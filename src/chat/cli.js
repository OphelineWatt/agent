import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import { askAgent } from '../agent/orchestrator.js';

const rl = readline.createInterface({ input, output });
const history = [];

console.log('NovaRetail Agent (RAG + SQL) — tapez "exit" pour quitter\n');

while (true) {
  const question = await rl.question('Vous > ');
  if (!question.trim() || ['exit', 'quit', 'q'].includes(question.trim().toLowerCase())) {
    break;
  }

  try {
    process.stdout.write('Routage... ');
    const result = await askAgent(question, history);
    console.log(`[${result.tool}] ${result.reason}\n`);
    console.log(`Assistant > ${result.answer}\n`);

    if (result.sql?.sql) {
      console.log(`SQL >\n${result.sql.sql}\n`);
    }
    if (result.rag?.sources?.length) {
      console.log(`Sources RAG : ${result.rag.sources.map((s) => s.source).join(', ')}\n`);
    }

    history.push({ role: 'user', content: question });
    history.push({ role: 'assistant', content: result.answer });
    if (history.length > 8) history.splice(0, history.length - 8);
  } catch (error) {
    console.error(`\nErreur : ${error.message}\n`);
  }
}

rl.close();
