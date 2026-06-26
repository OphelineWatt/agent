import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from '../config.js';
import { askAgent } from '../agent/orchestrator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const sessions = new Map();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
  const { message, sessionId = 'default' } = req.body ?? {};
  if (!message?.trim()) {
    return res.status(400).json({ error: 'message requis' });
  }

  try {
    const history = sessions.get(sessionId) ?? [];
    const result = await askAgent(message, history);

    history.push({ role: 'user', content: message });
    history.push({ role: 'assistant', content: result.answer });
    sessions.set(sessionId, history.slice(-8));

    res.json({
      answer: result.answer,
      tool: result.tool,
      reason: result.reason,
      sources: result.rag?.sources ?? [],
      sql: result.sql?.sql ?? null,
      rowCount: result.sql?.rowCount ?? null,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(config.port, () => {
  console.log(`Agent NovaRetail : http://localhost:${config.port}`);
});
