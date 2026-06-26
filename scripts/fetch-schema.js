import fs from 'fs/promises';
import { config } from '../src/config.js';

const schema = {
  tables: [
    {
      name: config.databricks.allowedTables[0],
      columns: [
        { name: 'date_vente', type: 'date', comment: 'Date de la vente' },
        { name: 'canal', type: 'string', comment: 'Canal de vente' },
        { name: 'categorie', type: 'string', comment: 'Catégorie produit' },
        { name: 'ca_ht', type: 'double', comment: 'Chiffre d\'affaires hors taxes' },
        { name: 'nb_lignes', type: 'int', comment: 'Nombre de lignes de vente' },
      ],
    },
    {
      name: config.databricks.allowedTables[1],
      columns: [
        { name: 'client_id', type: 'string', comment: 'Identifiant client' },
        { name: 'segment', type: 'string', comment: 'Segment client' },
        { name: 'churn_90j', type: 'int', comment: 'Churn 90 jours' },
        { name: 'region', type: 'string', comment: 'Région' },
      ],
    },
  ],
};

await fs.mkdir(config.dataDir, { recursive: true });
await fs.writeFile(config.schemaPath, JSON.stringify(schema, null, 2), 'utf8');
console.log(`Schéma SQL écrit dans ${config.schemaPath}`);
