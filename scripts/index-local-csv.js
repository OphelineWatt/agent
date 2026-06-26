import fs from 'fs/promises';
import path from 'path';
import { config } from '../src/config.js';

const rows = [
  { source: 'définition_churn', text: 'Le churn 90j correspond au pourcentage de clients ayant arrêté d\'acheter sur les 90 derniers jours.', embedding: [0.1, 0.2, 0.3] },
  { source: 'trend_ca_web', text: 'Le canal web connaît une croissance de CA de 12 % sur le dernier trimestre.', embedding: [0.2, 0.1, 0.4] },
];

await fs.mkdir(config.dataDir, { recursive: true });
await fs.writeFile(config.indexPath, JSON.stringify(rows, null, 2), 'utf8');
console.log(`Index local écrit dans ${config.indexPath}`);
