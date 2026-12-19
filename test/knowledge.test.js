import test from 'node:test';
import assert from 'node:assert/strict';
import { Knowledge } from '../src/knowledge.js';

const record = (id, dependsOn = [], status = 'reviewed') =>
  ({ id, text: `知识 ${id}`, source: 'test source', status, dependsOn });

test('withdrawal makes all descendants unusable', () => {
  const kb = new Knowledge([record('a'), record('b', ['a']), record('c', ['b']), record('d')]);
  assert.deepEqual(kb.withdraw('a'), ['a', 'b', 'c']);
  assert.equal(kb.usable('c'), false);
  assert.equal(kb.usable('d'), true);
});
test('pending evidence is excluded including its dependents', () => {
  const kb = new Knowledge([record('a', [], 'pending'), record('b', ['a'])]);
  assert.deepEqual(kb.search('知识'), []);
});
test('rejects missing dependencies, duplicate IDs and cycles', () => {
  assert.throws(() => new Knowledge([record('a', ['missing'])]));
  assert.throws(() => new Knowledge([record('a'), record('a')]));
  assert.throws(() => new Knowledge([record('a', ['b']), record('b', ['a'])]));
});
test('retrieves Chinese terms and excludes withdrawn records', async () => {
  const kb = await Knowledge.load(new URL('../data/demo.json', import.meta.url));
  assert.equal(kb.search('等边三角形')[0].id, 'equilateral');
  kb.withdraw('euclidean');
  assert.deepEqual(kb.search('等边三角形'), []);
});
