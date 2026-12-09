// Builds search records from the docs and uploads them to an Algolia index.
// Records use the DocSearch shape (hierarchy, content, url, anchor) so the Docusaurus search box can read them.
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

// The deployed site lives under a base path (for example /portfolio/). Set SITE_BASE_URL to match docusaurus.config.ts.
const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://asheet23.github.io').replace(/\/$/, '');
const BASE_URL = (process.env.SITE_BASE_URL || '/portfolio').replace(/\/$/, '');

// Convert one markdown or MDX section into plain text for search.
const strip = (s) =>
  s
    .replace(/^#\s.+$/gm, '') // top-level heading, already stored as the title
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '') // MDX comments
    .replace(/^(import|export)\s.+$/gm, '') // MDX imports and exports
    .replace(/<[A-Z][^>]*\/>/g, ' ') // self-closing React components
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ') // other tags
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/:::\w*[^\n]*/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const slugify = (h) => h.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

const sectionLabel = (url) => {
  const first = url.split('/').filter(Boolean)[0];
  const labels = { guides: 'Guides', concepts: 'Concepts', api: 'Trip Planner API', reference: 'Reference' };
  return labels[first] || 'Documentation';
};

const records = [];
for (const file of listMarkdown()) {
  const { meta, body } = parseFile(file);
  const pagePath = urlFor(file, meta);
  const title = meta.title || pagePath;
  const lvl0 = sectionLabel(pagePath);
  const fullUrl = (anchor) => `${SITE_ORIGIN}${BASE_URL}${pagePath === '/' ? '/' : pagePath}${anchor ? `#${anchor}` : ''}`;

  const add = (heading, text, anchor) => {
    const content = strip(text);
    if (!content) return;
    records.push({
      objectID: `${pagePath}${anchor ? `#${anchor}` : ''}`,
      type: heading ? 'lvl2' : 'lvl1',
      hierarchy: { lvl0, lvl1: title, lvl2: heading || null, lvl3: null, lvl4: null, lvl5: null, lvl6: null },
      content: content.slice(0, 4000),
      url: fullUrl(anchor),
      url_without_anchor: fullUrl(null),
      anchor: anchor || null,
    });
  };

  // Split at ## and ### headings: [intro, level, heading, text, level, heading, text, ...]
  const sections = body.split(/^(#{2,3})\s+(.+)$/m);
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

// Settings are applied first, because replaceAllObjects copies the existing index settings to the new index.
const { taskID } = await client.setSettings({
  indexName,
  indexSettings: {
    searchableAttributes: ['unordered(hierarchy.lvl1)', 'unordered(hierarchy.lvl2)', 'content'],
    attributesToRetrieve: ['hierarchy', 'content', 'anchor', 'url', 'url_without_anchor', 'type'],
    attributesToHighlight: ['hierarchy', 'content'],
    attributesToSnippet: ['content:15'],
    snippetEllipsisText: '…',
  },
});
await client.waitForTask({ indexName, taskID });

// replaceAllObjects swaps the index atomically, so searches never see a half-built index.
await client.replaceAllObjects({ indexName, objects: records });
console.log(`Uploaded ${records.length} records to index "${indexName}".`);
