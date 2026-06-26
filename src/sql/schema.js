import fs from 'fs/promises';
import { config } from '../config.js';

export async function loadSchema() {
  try {
    const content = await fs.readFile(config.schemaPath, 'utf8');
    const schema = JSON.parse(content);
    return schema?.tables ? schema : { tables: [] };
  } catch {
    return { tables: [] };
  }
}

export function schemaSummary(schema) {
  if (!schema || !Array.isArray(schema.tables) || schema.tables.length === 0) {
    return 'Aucun schéma SQL disponible. Veuillez exécuter npm run schema pour générer data/schema.json.';
  }

  return schema.tables
    .map((table) => {
      const columns = Array.isArray(table.columns)
        ? table.columns
            .map((column) => `  - ${column.name}: ${column.type}${column.comment ? ` (${column.comment})` : ''}`)
            .join('\n')
        : '  - colonnes non disponibles';
      return `Table ${table.name} :\n${columns}`;
    })
    .join('\n\n');
}
