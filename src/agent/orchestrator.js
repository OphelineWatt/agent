import { chat } from '../chat/llm.js';
import { routeQuestion } from './router.js';
import { toolRag, toolSql } from './tools.js';

const SYNTHESIS_SYSTEM = `Tu es l'assistant NovaRetail unifié.

Tu réponds TOUJOURS en français, clairement et sans inventer de chiffres.
Tu fusionnes les résultats des outils RAG et SQL si les deux sont fournis.
Cite les sources RAG et mentionne le SQL exécuté si pertinent.`;

export async function askAgent(question, history = []) {
  const { tool, reason } = await routeQuestion(question);

  if (tool === 'none') {
    const answer = await chat([
      { role: 'system', content: 'Tu es un assistant NovaRetail. Réponds brièvement en français.' },
      ...history,
      { role: 'user', content: question },
    ]);

    return { answer, tool, reason };
  }

  let ragResult = null;
  let sqlResult = null;

  if (tool === 'rag' || tool === 'both') {
    ragResult = await toolRag(question, history);
  }

  if (tool === 'sql' || tool === 'both') {
    sqlResult = await toolSql(question);
  }

  if (tool === 'rag') {
    return { answer: ragResult.answer, tool, reason, rag: ragResult };
  }

  if (tool === 'sql') {
    return { answer: sqlResult.answer, tool, reason, sql: sqlResult };
  }

  const answer = await chat([
    { role: 'system', content: SYNTHESIS_SYSTEM },
    {
      role: 'user',
      content: [
        `Question : ${question}`,
        `Raison du routage : ${reason}`,
        ragResult
          ? `--- RAG ---\n${ragResult.answer}\nSources : ${JSON.stringify(ragResult.sources)}`
          : '',
        sqlResult
          ? `--- SQL ---\n${sqlResult.answer}\nSQL : ${sqlResult.sql}\n(${sqlResult.rowCount} lignes)`
          : '',
      ]
        .filter(Boolean)
        .join('\n\n'),
    },
  ]);

  return { answer, tool, reason, rag: ragResult, sql: sqlResult };
}
