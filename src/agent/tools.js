import { retrieveContext } from '../rag/retriever.js';
import { askLlm as askRagLlm } from '../rag/answer.js';
import { askDataQuestion } from '../sql/pipeline.js';

export async function toolRag(question, history = []) {
  const { hits, context } = await retrieveContext(question);
  const answer = await askRagLlm(question, context, history);

  return {
    tool: 'rag',
    answer,
    sources: hits.map((h) => ({ source: h.source, score: h.score })),
  };
}

export async function toolSql(question) {
  const { answer, sql, rowCount, rows } = await askDataQuestion(question);

  return {
    tool: 'sql',
    answer,
    sql,
    rowCount,
    rows,
  };
}

export const TOOL_CATALOG = [
  {
    id: 'rag',
    description: 'Documentation métier, définitions, tendances indexées, pas de chiffres temps réel.',
    examples: [
      "C'est quoi le churn 90j ?",
      'Quelles régions ont le plus fort taux de churn indexé ?',
      'Résume les ventes par canal',
    ],
  },
  {
    id: 'sql',
    description: 'Requêtes analytiques sur Databricks en temps réel : CA, marge, segments, agrégats précis.',
    examples: [
      "Quel canal génère le plus de CA aujourd'hui ?",
      'Combien de clients Premium sont en churn ?',
      'Top 5 magasins par marge',
    ],
  },
];
