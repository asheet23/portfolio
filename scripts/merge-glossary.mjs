// Merges candidate terms into glossary/glossary.json without overwriting existing definitions.
// New terms are added with an empty definition so a writer can fill them in.
// Usage: npm run glossary:merge
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const GLOSSARY = 'glossary/glossary.json';
const CANDIDATES = 'glossary/candidates.json';

const glossary = existsSync(GLOSSARY) ? JSON.parse(readFileSync(GLOSSARY, 'utf8')) : [];
if (!existsSync(CANDIDATES)) {
  console.error('glossary/candidates.json not found. Run "npm run glossary:extract" first.');
  process.exit(1);
}
const candidates = JSON.parse(readFileSync(CANDIDATES, 'utf8'));

const known = new Set(glossary.map((e) => e.term.toLowerCase()));
let added = 0;
for (const { term } of candidates) {
  if (!known.has(term.toLowerCase())) {
    glossary.push({ term, definition: '' });
    known.add(term.toLowerCase());
    added += 1;
  }
}

glossary.sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
writeFileSync(GLOSSARY, JSON.stringify(glossary, null, 2) + '\n');

const missing = glossary.filter((e) => !e.definition).map((e) => e.term);
console.log(`Added ${added} new term(s). Total: ${glossary.length}.`);
if (missing.length) console.log(`Needs a definition: ${missing.join(', ')}`);
