import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function qualify(table) {
  const catalog = process.env.DATABRICKS_CATALOG?.trim();
  const schema = process.env.DATABRICKS_SCHEMA_DATAMART || 'datamart';
  const prefix = catalog ? `${catalog}.${schema}` : schema;
  return `${prefix}.${table}`;
}

const allowedTables = (process.env.ALLOWED_TABLES || 'dm_ventes_commercial,dm_marketing_client')
  .split(',')
  .map((t) => t.trim())
  .filter(Boolean);

export const config = {
  root,
  dataDir: path.join(root, 'data'),
  indexPath: path.join(root, 'data', 'index.json'),
  schemaPath: path.join(root, 'data', 'schema.json'),
  databricks: {
    host: process.env.DATABRICKS_HOST,
    path: process.env.DATABRICKS_HTTP_PATH,
    token: process.env.DATABRICKS_TOKEN,
    catalog: process.env.DATABRICKS_CATALOG?.trim() || '',
    schema: process.env.DATABRICKS_SCHEMA_DATAMART || 'datamart',
    allowedTables: allowedTables.map(qualify),
  },
  ollama: {
    baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    chatModel: process.env.OLLAMA_CHAT_MODEL || 'llama3.2',
    embedModel: process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text',
  },
  rag: {
    topK: Number(process.env.RAG_TOP_K) || 5,
    chunkSize: 800,
    chunkOverlap: 100,
  },
  sql: {
    maxRows: Number(process.env.SQL_MAX_ROWS) || 500,
    timeoutMs: Number(process.env.SQL_QUERY_TIMEOUT_MS) || 30000,
  },
  port: Number(process.env.PORT) || 3002,
};
