// Builds search records from the docs and uploads them to an Algolia index.
// Separate indexes are used for dev and prod: <ALGOLIA_INDEX_PREFIX>_dev and <ALGOLIA_INDEX_PREFIX>_prod.
//
// Usage:
//   node scripts/algolia-index.mjs --dry-run        Build records and write search-records.json only
//   node scripts/algolia-index.mjs --env=dev        Upload to the dev index
//   node scripts/algolia-index.mjs --env=prod       Upload to the prod index
import 'dotenv/config';
import { writeFileSync } from 'node:fs';
import { listMarkdown, parseFile, urlFor } from './lib.mjs';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const envArg = (args.find((a) => a.startsWith('--env=')) || '--env=dev').split('=')[1];
if (!['dev', 'prod'].includes(envArg)) {
  console.error(`Unknown --env value "${envArg}". Use dev or prod.`);
  process.exit(1);
}

const strip = (s) =>
  s
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/:::\w*[^\n]*/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const slugify = (h) => h.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

const records = [];
for (const file of listMarkdown()) {
  const { meta, body } = parseFile(file);
  const pageUrl = urlFor(file, meta);
  const title = meta.title || pageUrl;
  // Split the body into sections at each heading.
  const sections = body.split(/^(#{2,3})\s+(.+)$/m);
  // sections: [intro, level, heading, text, level, heading, text, ...]
  const add = (heading, text, anchor) => {
    const content = strip(text);
    if (!content) return;
    records.push({
      objectID: `${pageUrl}${anchor ? `#${anchor}` : ''}`,
      title,
      heading: heading || title,
      description: meta.description || '',
      content: content.slice(0, 4000),
      url: anchor ? `${pageUrl}#${anchor}` : pageUrl,
    });
  };
  add(null, sections[0], null);
  for (let i = 1; i < sections.length; i += 3) {
    const heading = sections[i + 1].replace(/\s*\{#[^}]+\}\s*$/, '').trim();
    add(heading, sections[i + 2] || '', slugify(heading));
  }
}

console.log(`Built ${records.length} search records from ${listMarkdown().length} files.`);

if (dryRun) {
  writeFileSync('search-records.json', JSON.stringify(records, null, 2) + '\n');
  console.log('Dry run: wrote search-records.json. Nothing was uploaded.');
  process.exit(0);
}

const { ALGOLIA_APP_ID, ALGOLIA_ADMIN_KEY, ALGOLIA_INDEX_PREFIX = 'docs_portfolio' } = process.env;
if (!ALGOLIA_APP_ID || !ALGOLIA_ADMIN_KEY) {
  console.error('Missing ALGOLIA_APP_ID or ALGOLIA_ADMIN_KEY. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const { algoliasearch } = await import('algoliasearch');
const client = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_ADMIN_KEY);
const indexName = `${ALGOLIA_INDEX_PREFIX}_${envArg}`;

// replaceAllObjects swaps the index atomically, so searches never see a half-built index.
await client.replaceAllObjects({ indexName, objects: records });
console.log(`Uploaded ${records.length} records to index "${indexName}".`);
