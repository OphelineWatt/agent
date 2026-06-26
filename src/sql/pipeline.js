import { chat } from '../chat/llm.js';
import { config } from '../config.js';
import { loadSchema, schemaSummary } from './schema.js';
import { executeQuery } from '../databricks/client.js';

const SYSTEM_SQL = `Tu es un assistant SQL pour NovaRetail.

Tu dois générer une requête SQL SELECT valide et uniquement SELECT.
La réponse doit être en français, et tu dois indiquer une explication courte si tu n'as pas assez de données.
Utilise uniquement les tables autorisées du schéma fourni.`;

const SYSTEM_SUMMARY = `Tu es un assistant NovaRetail.

Tu résumes le résultat d'une requête SQL dans un langage clair et professionnel en français.
Ne donne que les chiffres et le sens, sans inventer de données.`;

function extractSql(raw) {
  const match = raw.match(/\bselect[\s\S]*?(;|$)/i);
  if (!match) return raw.trim();
  return match[0].trim().replace(/;\s*$/, '');
}

function sanitizeSql(sql) {
  const cleaned = sql.trim();
  if (!/^select\b/i.test(cleaned)) {
    throw new Error('Le SQL généré doit commencer par SELECT.');
  }

  const forbidden = /\b(insert|update|delete|drop|create|alter|truncate|merge)\b/i;
  if (forbidden.test(cleaned)) {
    throw new Error('Le SQL généré contient des instructions interdites.');
  }

  const allowedShortNames = config.databricks.allowedTables.map((name) => name.split('.').slice(-1)[0]);
  const containsAllowed = allowedShortNames.some((table) => new RegExp(`\\b${table}\\b`, 'i').test(cleaned));
  if (!containsAllowed) {
    throw new Error('La requête SQL ne référence pas de table autorisée.');
  }

  return cleaned;
}

function rowsToJson(rows) {
  try {
    return JSON.stringify(rows, null, 2);
  } catch {
    return String(rows);
  }
}

function buildTableQualificationMap() {
  return config.databricks.allowedTables.reduce((map, qualified) => {
    const shortName = qualified.split('.').slice(-1)[0];
    map[shortName.toLowerCase()] = qualified;
    return map;
  }, {});
}

function qualifySqlTables(sql) {
  const mapping = buildTableQualificationMap();
  const pattern = new RegExp(`(?<![\\w.])(${Object.keys(mapping).join('|')})(?![\\w.])`, 'gi');
  return sql.replace(pattern, (match) => mapping[match.toLowerCase()] || match);
}

export async function askDataQuestion(question) {
  const schema = await loadSchema();
  const schemaText = schemaSummary(schema);

  const rawSql = await chat([
    { role: 'system', content: SYSTEM_SQL },
    {
      role: 'user',
      content: `Schéma disponible :\n${schemaText}\n\nQuestion : ${question}\n\nRetourne uniquement la requête SQL SELECT.`,
    },
  ], { temperature: 0 });

  const sql = sanitizeSql(qualifySqlTables(extractSql(rawSql)));
  const rows = await executeQuery(sql, { maxRows: config.sql.maxRows, timeoutMs: config.sql.timeoutMs });
  const answer = await chat([
    { role: 'system', content: SYSTEM_SUMMARY },
    {
      role: 'user',
      content: `Question : ${question}\nSQL exécuté : ${sql}\nRésultats : ${rowsToJson(rows)}`,
    },
  ], { temperature: 0 });

  return {
    answer,
    sql,
    rowCount: Array.isArray(rows) ? rows.length : 0,
    rows,
  };
}
