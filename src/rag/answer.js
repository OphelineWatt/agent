import { chat } from '../chat/llm.js';

const SYSTEM = `Tu es un assistant analytique NovaRetail.

Réponds en français, uniquement à partir du contexte RAG fourni.
Ne invente pas de chiffres. Si l'info manque, dis-le clairement.`;

export async function askLlm(question, context, history = []) {
  return chat([
    { role: 'system', content: SYSTEM },
    ...history,
    {
      role: 'user',
      content: `Contexte RAG :\n\n${context}\n\n---\n\nQuestion : ${question}`,
    },
  ]);
}
