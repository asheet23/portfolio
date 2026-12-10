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

// Remove fenced code blocks. Runs before the page is split, so "##" lines inside code are not read as headings.
const removeCodeBlocks = (s) => s.replace(/^\s*(```|~~~)[\s\S]*?^\s*\1\s*$/gm, ' ');

// Convert one markdown or MDX section into plain text for search.
const strip = (s) =>
  s
    .replace(/^#\s.+$/gm, '') // top-level heading, already stored as the title
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '') // MDX comments
    .replace(/^import\s[\s\S]*?from\s+['"][^'"]+['"];?[ \t]*$/gm, '') // MDX imports, including multi-line ones
    .replace(/^import\s+['"][^'"]+['"];?[ \t]*$/gm, '') // side-effect imports
    .replace(/^export\s.+$/gm, '') // MDX exports
    .replace(/<[A-Z][^>]*\/>/g, ' ') // self-closing React components
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ') // other tags
    .replace(/```[\s\S]*?```/g, ' ') // any code block left over
    .replace(/:::\w*[^\n]*/g, ' ') // admonition markers
    .replace(/^\s*\|?\s*:?-{3,}[-|: ]*$/gm, ' ') // table separator rows and horizontal rules
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // links and images: keep the text
    .replace(/[*`>#|]/g, ' ') // markdown symbols; underscores are kept so identifiers like trip_id stay searchable
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const slugify = (h) =>
  h
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // link text only
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

// Heading text as it appears on the page, without markdown symbols.
const cleanHeading = (h) =>
  h
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .trim();

const sectionLabel = (url) => {
  // URLs start with the /docs route base, so skip it to find the real section.
  const first = url.split('/').filter(Boolean).filter((part, i) => !(i === 0 && part === 'docs'))[0];
  const labels = { guides: 'Guides', concepts: 'Concepts', api: 'Trip Planner API', reference: 'Reference' };
  return labels[first] || 'Documentation';
};

const files = listMarkdown();
const records = [];
let skipped = 0;

for (const file of files) {
  const { meta, body: rawBody } = parseFile(file);

  // Draft and unlisted pages are not public, so they stay out of search.
  if (meta.draft || meta.unlisted) {
    skipped++;
    continue;
  }

  const body = removeCodeBlocks(rawBody);
  const pagePath = urlFor(file, meta);
  // Docusaurus uses the first # heading when the front matter has no title.
  const h1 = body.match(/^#\s+(.+)$/m)?.[1];
  const title = meta.title || (h1 ? cleanHeading(h1) : pagePath);
  const lvl0 = sectionLabel(pagePath);
  const fullUrl = (anchor) => `${SITE_ORIGIN}${BASE_URL}${pagePath}${anchor ? `#${anchor}` : ''}`;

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

  // Anchors follow Docusaurus: an explicit {#id} wins, and repeated slugs get -1, -2, ... like on the page.
  const seen = {};
  for (let i = 1; i < sections.length; i += 3) {
    const raw = sections[i + 1];
    const customId = raw.match(/\{#([^}]+)\}\s*$/)?.[1];
    const heading = cleanHeading(raw.replace(/\s*\{#[^}]+\}\s*$/, ''));
    let anchor = customId || slugify(heading);
    if (seen[anchor] !== undefined) anchor = `${anchor}-${++seen[anchor]}`;
    else seen[anchor] = 0;
    add(heading, sections[i + 2] || '', anchor);
  }
}

console.log(
  `Built ${records.length} search records from ${files.length - skipped} files` +
    (skipped ? ` (skipped ${skipped} draft or unlisted).` : '.'),
);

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

// Records go up first. replaceAllObjects builds a temporary index and swaps it in atomically,
// so searches never see a half-built index.
await client.replaceAllObjects({ indexName, objects: records });
console.log(`Uploaded ${records.length} records to index "${indexName}".`);

// Settings only need to be sent when they differ from the live index. replaceAllObjects carries the
// existing settings over to the new index, so on most runs there is nothing to change.
const indexSettings = {
  searchableAttributes: ['unordered(hierarchy.lvl1)', 'unordered(hierarchy.lvl2)', 'content'],
  attributesToRetrieve: ['hierarchy', 'content', 'anchor', 'url', 'url_without_anchor', 'type'],
  attributesToHighlight: ['hierarchy', 'content'],
  attributesToSnippet: ['content:15'],
  snippetEllipsisText: '…',
};
const current = await client.getSettings({ indexName });
const changed = Object.keys(indexSettings).filter(
  (key) => JSON.stringify(current[key]) !== JSON.stringify(indexSettings[key]),
);

if (changed.length === 0) {
  console.log('Index settings are already up to date.');
} else {
  const { taskID } = await client.setSettings({ indexName, indexSettings });
  console.log(`Sent updated settings (${changed.join(', ')}).`);
  // Wait about a minute at most. If Algolia is slow, the settings still apply on their own,
  // and the records are already live, so the job does not need to hang or fail.
  try {
    await client.waitForTask({ indexName, taskID, maxRetries: 15 });
    console.log('Index settings applied.');
  } catch {
    console.warn(`Settings task ${taskID} is still pending on Algolia's side. It will finish on its own.`);
  }
}
