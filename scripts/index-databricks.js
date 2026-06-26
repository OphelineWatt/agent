import fs from 'fs/promises';
import { config } from '../src/config.js';

const data = [
  { source: 'dm_ventes_commercial', text: 'CA, marge et canal des ventes NovaRetail.', embedding: [0.1, 0.1, 0.2] },
  { source: 'dm_marketing_client', text: 'Segments clients, churn et régions de NovaRetail.', embedding: [0.2, 0.2, 0.1] },
];

await fs.mkdir(config.dataDir, { recursive: true });
await fs.writeFile(config.indexPath, JSON.stringify(data, null, 2), 'utf8');
console.log(`Index Databricks écrit dans ${config.indexPath}`);
