import fs from 'fs/promises';
import path from 'path';
import { config } from '../config.js';
import { embedText } from './embeddings.js';

let cache = null;

export async function loadIndex() {
  if (cache) return cache;

  try {
    const content = await fs.readFile(config.indexPath, 'utf8');
    const index = JSON.parse(content);
    cache = Array.isArray(index) ? index : index.documents ?? [];
    return cache;
  } catch (error) {
    return [];
  }
}

export function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, value, idx) => sum + value * b[idx], 0);
  const magA = Math.sqrt(a.reduce((sum, value) => sum + value * value, 0));
  const magB = Math.sqrt(b.reduce((sum, value) => sum + value * value, 0));
  return magA === 0 || magB === 0 ? 0 : dot / (magA * magB);
}

function topK(hits, k) {
  return hits.sort((a, b) => b.score - a.score).slice(0, k);
}

export async function retrieveContext(question) {
  const index = await loadIndex();
  const queryEmbedding = await embedText(question);
  const hits = index.map((item) => {
    const score = Array.isArray(item.embedding)
      ? cosineSimilarity(queryEmbedding, item.embedding)
      : 0;
    return { ...item, score };
  });

  const topHits = topK(hits, config.rag.topK);
  const context = topHits.map((hit) => `Source: ${hit.source}

${hit.text}`).join('\n\n');

  return { hits: topHits, context };
}
