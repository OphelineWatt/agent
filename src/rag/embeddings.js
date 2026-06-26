import { config } from '../config.js';

export async function embedText(text) {
  const response = await fetch(`${config.ollama.baseUrl}/api/embed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.ollama.embedModel,
      input: text,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Ollama embeddings error (${response.status}): ${body}`);
  }

  const data = await response.json();
  const embedding = data.embedding ?? data.embeddings?.[0];
  if (!Array.isArray(embedding)) {
    throw new Error('Ollama returned unrecognized embedding format');
  }
  return embedding;
}
