import * as databricks from '@databricks/sql';
import { config } from '../config.js';

const { DBSQLClient } = databricks;

export async function createClient() {
  if (!config.databricks.host || !config.databricks.path || !config.databricks.token) {
    throw new Error('Databricks connection variables manquantes dans .env');
  }

  const client = new DBSQLClient();
  await client.connect({
    host: config.databricks.host,
    path: config.databricks.path,
    token: config.databricks.token,
    telemetryEnabled: false,
  });
  return client;
}

export async function executeQuery(sql, { maxRows = 500, timeoutMs = 30000 } = {}) {
  const client = await createClient();
  try {
    const session = await client.openSession();
    const operation = await session.executeStatement(sql, { maxRows, queryTimeout: timeoutMs });
    const rows = await operation.fetchAll({ maxRows });
    await operation.close();
    await session.close();
    return rows;
  } finally {
    await client.close();
  }
}
