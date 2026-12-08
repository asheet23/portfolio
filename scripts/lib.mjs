// Shared helpers for the docs scripts. Original code written for this portfolio.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const DOCS_DIR = 'docs';

/** Recursively list markdown files under a directory. */
export function listMarkdown(dir = DOCS_DIR) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...listMarkdown(full));
    else if (/\.mdx?$/.test(name)) out.push(full);
  }
  return out.sort();
}

/** Split a markdown file into front matter (simple key: value) and body. */
export function parseFile(path) {
  const raw = readFileSync(path, 'utf8');
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta = {};
  let body = raw;
  if (match) {
    body = match[2];
    for (const line of match[1].split('\n')) {
      const m = line.match(/^([A-Za-z_]+):\s*(.*)$/);
      if (m) meta[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
  return { meta, body };
}

/** Build the site-relative URL for a docs file (docs are served from the site root). */
export function urlFor(path, meta) {
  if (meta.slug) return meta.slug.startsWith('/') ? meta.slug : `/${meta.slug}`;
  const rel = relative(DOCS_DIR, path).split(sep).join('/').replace(/\.mdx?$/, '');
  if (rel.endsWith('/index')) return `/${rel.slice(0, -'/index'.length)}`;
  return `/${rel}`;
}
