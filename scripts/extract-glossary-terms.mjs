// Scans the docs for bold terms (**term**) and writes candidate glossary terms.
// Usage: npm run glossary:extract
import { writeFileSync } from 'node:fs';
import { listMarkdown, parseFile, posix } from './lib.mjs';

const candidates = new Map(); // lowercase term -> { term, files:Set }

for (const file of listMarkdown()) {
  if (posix(file).endsWith('reference/glossary.md')) continue; // generated page
  const { body } = parseFile(file);
  for (const m of body.matchAll(/\*\*([^*\n]+)\*\*/g)) {
    const term = m[1].trim();
    // Skip labels, code spans, and long phrases: these are not glossary terms.
    if (term.endsWith(':') || term.includes('`') || term.split(/\s+/).length > 4) continue;
    const key = term.toLowerCase();
    if (!candidates.has(key)) candidates.set(key, { term, files: new Set() });
    candidates.get(key).files.add(posix(file));
  }
}

const result = [...candidates.values()]
  .map(({ term, files }) => ({ term, files: [...files].sort() }))
  .sort((a, b) => a.term.localeCompare(b.term));

writeFileSync('glossary/candidates.json', JSON.stringify(result, null, 2) + '\n');
console.log(`Found ${result.length} candidate terms. Wrote glossary/candidates.json`);
