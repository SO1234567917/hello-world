import { readFile, writeFile } from 'node:fs/promises';

// Records are reviewed by a person before they can be used as evidence.
export class Knowledge {
  constructor(records = []) {
    this.records = new Map();
    for (const record of records) this.add(record);
    for (const record of this.records.values()) {
      for (const id of record.dependsOn) {
        if (!this.records.has(id)) throw new Error(`Missing dependency: ${id}`);
      }
    }
    for (const id of this.records.keys()) this.checkCycles(id, new Set());
  }

  add(record) {
    if (!record || typeof record.id !== 'string' || !record.id ||
        typeof record.text !== 'string' || !record.text ||
        typeof record.source !== 'string' || !record.source ||
        !['pending', 'reviewed', 'withdrawn'].includes(record.status) ||
        (record.dependsOn !== undefined && (!Array.isArray(record.dependsOn) ||
          record.dependsOn.some(id => typeof id !== 'string')))) {
      throw new Error('Invalid record');
    }
    if (this.records.has(record.id)) throw new Error(`Duplicate id: ${record.id}`);
    this.records.set(record.id, { ...record, dependsOn: [...(record.dependsOn ?? [])] });
  }

  checkCycles(id, path) {
    if (path.has(id)) throw new Error(`Dependency cycle: ${id}`);
    const next = new Set(path).add(id);
    for (const dep of this.records.get(id).dependsOn) this.checkCycles(dep, next);
  }

  usable(id, seen = new Set()) {
    const record = this.records.get(id);
    if (!record || record.status !== 'reviewed' || seen.has(id)) return false;
    const next = new Set(seen).add(id);
    return record.dependsOn.every(dep => this.usable(dep, next));
  }

  withdraw(id) {
    const record = this.records.get(id);
    if (!record) throw new Error(`Unknown id: ${id}`);
    record.status = 'withdrawn';
    return [...this.records.keys()].filter(key => {
      if (key === id) return true;
      return this.dependsOn(key, id);
    });
  }

  dependsOn(id, target, seen = new Set()) {
    if (seen.has(id)) return false;
    const next = new Set(seen).add(id);
    return (this.records.get(id)?.dependsOn ?? []).some(dep =>
      dep === target || this.dependsOn(dep, target, next));
  }

  search(query, limit = 5) {
    // Simple lexical retrieval, including character pairs for Chinese text.
    const tokens = value => {
      const s = value.toLowerCase();
      const words = s.match(/[a-z0-9]+/g) ?? [];
      const chars = s.match(/[\p{Script=Han}]+/gu) ?? [];
      return new Set([...words, ...chars.flatMap(c => c.length === 1 ? [c] :
        Array.from({ length: c.length - 1 }, (_, i) => c.slice(i, i + 2)))]);
    };
    const q = tokens(query);
    return [...this.records.values()].filter(r => this.usable(r.id)).map(r => {
      const terms = tokens(r.text);
      return { record: r, score: [...q].filter(t => terms.has(t)).length };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score ||
      a.record.id.localeCompare(b.record.id)).slice(0, limit).map(x => x.record);
  }

  async save(path) {
    await writeFile(path, JSON.stringify([...this.records.values()], null, 2) + '\n', 'utf8');
  }

  static async load(path) {
    return new Knowledge(JSON.parse(await readFile(path, 'utf8')));
  }
}
