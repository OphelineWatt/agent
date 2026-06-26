import { chat } from '../chat/llm.js';
import { TOOL_CATALOG } from './tools.js';

const ROUTER_SYSTEM = `Tu es un routeur d'intention pour NovaRetail.

Tu choisis UN SEUL outil parmi : rag, sql, both, none.

Règles :
- "rag" : définitions, documentation, tendances déjà indexées, pas besoin de chiffre frais
- "sql" : agrégat, comptage, top N, filtre précis, chiffre à jour sur Databricks
- "both" : besoin de contexte métier ET de chiffres temps réel dans la même réponse
- "none" : salutation ou hors sujet NovaRetail

Réponds UNIQUEMENT avec un JSON valide :
{"tool":"rag|sql|both|none","reason":"courte explication en français"}`;

export async function routeQuestion(question) {
  const catalog = TOOL_CATALOG.map(
    (t) => `- ${t.id} : ${t.description}\n  Exemples : ${t.examples.join(' ; ')}`
  ).join('\n');

  const raw = await chat(
    [
      { role: 'system', content: ROUTER_SYSTEM },
      {
        role: 'user',
        content: `Catalogue outils :\n${catalog}\n\nQuestion : ${question}`,
      },
    ],
    { temperature: 0 }
  );

  return parseRouterJson(raw, question);
}

function parseRouterJson(raw, question) {
  try {
    const match = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : raw);
    const tool = ['rag', 'sql', 'both', 'none'].includes(parsed.tool)
      ? parsed.tool
      : fallbackRoute(question);
    return { tool, reason: parsed.reason || 'routage par défaut' };
  } catch {
    return { tool: fallbackRoute(question), reason: 'parse JSON échoué — heuristique' };
  }
}

function fallbackRoute(question) {
  const q = question.toLowerCase();
  if (/^(bonjour|salut|hello|merci)/.test(q.trim())) return 'none';
  if (/\b(combien|total|top \d|somme|moyenne|ca |chiffre|nombre de)\b/.test(q)) return 'sql';
  if (/\b(c'est quoi|définition|explique|signifie)\b/.test(q)) return 'rag';
  return 'both';
}
