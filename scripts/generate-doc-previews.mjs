import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const DOCS_DIR = resolve('docs');
const OUTPUT_FILE = resolve('static/docs-previews.json');
const DOCS_ROUTE_BASE = '/docs';
const MAX_EXCERPT_LENGTH = 180;

function unquote(value) {
  const text = value.trim();
  if (text.startsWith('"') && text.endsWith('"')) {
    try {
      return JSON.parse(text);
    } catch {
      return text.slice(1, -1);
    }
  }
  if (text.startsWith("'") && text.endsWith("'")) {
    return text.slice(1, -1).replace(/''/g, "'");
  }
  return text;
}

function parseFrontMatter(source) {
  const match = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  if (!match) return {fields: {}, body: source};

  const lines = match[1].split(/\r?\n/);
  const fields = {};

  for (let index = 0; index < lines.length; index += 1) {
    const field = lines[index].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!field) continue;

    const [, key, rawValue] = field;
    if (rawValue === '>' || rawValue === '|' || rawValue === '>-' || rawValue === '|-') {
      const block = [];
      while (index + 1 < lines.length && /^\s+/.test(lines[index + 1])) {
        block.push(lines[index + 1].trim());
        index += 1;
      }
      fields[key] = block.join(' ');
    } else {
      fields[key] = unquote(rawValue);
    }
  }

  return {fields, body: source.slice(match[0].length)};
}

function cleanMarkdown(text) {
  return text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<https?:\/\/[^>]+>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\x60([^\x60]+)\x60/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/\\([\\`*_{}\[\]()#+\-.!])/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstProseParagraph(body) {
  const paragraphs = [];
  let current = [];
  let inFence = false;
  let inAdmonition = false;

  function flush() {
    const paragraph = cleanMarkdown(current.join(' '));
    current = [];
    if (paragraph) paragraphs.push(paragraph);
  }

  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (/^(?:```|~~~)/.test(line)) {
      flush();
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (line.startsWith(':::')) {
      flush();
      inAdmonition = !inAdmonition;
      continue;
    }
    if (inAdmonition) continue;

    if (!line) {
      flush();
      if (paragraphs.length) break;
      continue;
    }

    if (
      /^#{1,6}\s/.test(line) ||
      /^(?:import|export)\s/.test(line) ||
      /^<[^>]+>/.test(line) ||
      /^(?:[-*+]\s|\d+[.)]\s|\|)/.test(line)
    ) {
      flush();
      if (paragraphs.length) break;
      continue;
    }

    current.push(line);
  }

  if (!paragraphs.length) flush();
  return paragraphs[0] || '';
}

function shorten(text) {
  if (text.length <= MAX_EXCERPT_LENGTH) return text;
  const shortened = text.slice(0, MAX_EXCERPT_LENGTH - 1);
  const lastSpace = shortened.lastIndexOf(' ');
  return (lastSpace > MAX_EXCERPT_LENGTH * 0.65 ? shortened.slice(0, lastSpace) : shortened).trimEnd() + '…';
}

function routeFor(relativeFile, fields) {
  const sourcePath = relativeFile.replace(/\\/g, '/').replace(/\.(?:md|mdx)$/i, '');
  const pathParts = sourcePath.split('/');
  const fileName = pathParts.pop();
  const docId = fields.id || fileName;
  let docPath = [...pathParts, docId].filter(Boolean).join('/');

  if (fields.slug) {
    const slug = String(fields.slug).replace(/^\/+|\/+$/g, '');
    docPath = slug.startsWith('docs/') ? slug.slice('docs/'.length) : slug;
  }

  docPath = docPath.replace(/\/index$/i, '').replace(/^\/+|\/+$/g, '');
  return docPath ? DOCS_ROUTE_BASE + '/' + docPath : DOCS_ROUTE_BASE;
}

async function collectFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(path));
    else if (entry.isFile() && /\.(?:md|mdx)$/i.test(entry.name)) files.push(path);
  }
  return files;
}

const previews = {};
const sourceFiles = await collectFiles(DOCS_DIR);

for (const filePath of sourceFiles) {
  const source = await readFile(filePath, 'utf8');
  const {fields, body} = parseFrontMatter(source);
  if (String(fields.unlisted || '').toLowerCase() === 'true') continue;

  const relativeFile = relative(DOCS_DIR, filePath);
  if (relativeFile.split(/[\\/]/).some((part) => part.startsWith('_'))) continue;

  const heading = body.match(/^#\s+(.+)$/m)?.[1];
  const title = cleanMarkdown(fields.title || heading || relativeFile.replace(/\.(?:md|mdx)$/i, ''));
  const description = cleanMarkdown(fields.description || '');
  const paragraph = firstProseParagraph(body);
  let excerptSource = description && description.toLowerCase() !== title.toLowerCase()
    ? description
    : paragraph || description;
  if (!excerptSource || excerptSource.toLowerCase() === title.toLowerCase()) {
    excerptSource = `Reference page for ${title} in the sample Trip Planner API.`;
  }
  const excerpt = shorten(cleanMarkdown(excerptSource));

  previews[routeFor(relativeFile, fields)] = {title, excerpt};
}

await writeFile(OUTPUT_FILE, JSON.stringify(previews, null, 2) + '\n', 'utf8');
console.log(`Generated previews for ${Object.keys(previews).length} documentation pages.`);
