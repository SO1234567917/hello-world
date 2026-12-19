import { readFile } from 'node:fs/promises';
import { Knowledge } from './knowledge.js';

const kb = await Knowledge.load(new URL('../data/demo.json', import.meta.url));
const cases = JSON.parse(await readFile(new URL('../data/retrieval-cases.json', import.meta.url), 'utf8'));
let correct = 0;
for (const { query, expected } of cases) {
  const actual = kb.search(query, 1)[0]?.id;
  if (actual === expected) correct++;
  else console.log(JSON.stringify({ query, expected, actual }));
}
console.log(`检索首位命中 ${correct}/${cases.length}`);
if (correct !== cases.length) process.exitCode = 1;
