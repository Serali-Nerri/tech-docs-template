import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const PUBLIC_ASSETS_DIR = path.join(DOCS_DIR, 'public');
const INTERNAL_DIR = path.join(DOCS_DIR, 'internal');
const MANIFEST_PATH = path.join(DOCS_DIR, '.vitepress', 'manifest.ts');
const META_PATH = path.join(DOCS_DIR, '.vitepress', 'project.meta.json');
const OPENAPI_PATH = path.join(PUBLIC_ASSETS_DIR, 'openapi.yaml');

const VALID_DOC_TYPES = new Set([
  'overview',
  'tutorial',
  'how-to',
  'reference',
  'explanation',
  'adr',
  'rfc',
  'runbook',
]);
const VALID_AUDIENCES = new Set(['public', 'internal']);
const VALID_STATUSES = new Set(['template', 'draft', 'review', 'published']);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PLACEHOLDER_RE = /\{\{[A-Z0-9_]+\}\}/g;

const args = new Set(process.argv.slice(2));
const strictMode = args.has('--strict');

const errors = [];

function addError(file, message) {
  const rel = path.relative(ROOT_DIR, file);
  errors.push(`${rel}: ${message}`);
}

function collectMarkdownFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '.vitepress' || entry.name === 'public') {
        continue;
      }
      collectMarkdownFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(full);
    }
  }
  return out;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    return null;
  }
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!kv) {
      continue;
    }
    const rawValue = kv[2].trim();
    const unquoted =
      (rawValue.startsWith('"') && rawValue.endsWith('"')) ||
      (rawValue.startsWith("'") && rawValue.endsWith("'"))
        ? rawValue.slice(1, -1)
        : rawValue;
    fields[kv[1]] = unquoted;
  }
  return { fields, body: content.slice(match[0].length) };
}

function stripCodeBlocks(markdown) {
  const lines = markdown.split(/\r?\n/);
  const kept = [];
  let fence = null;

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (!fence) {
      const open = trimmed.match(/^(`{3,}|~{3,})/);
      if (open) {
        fence = open[1][0].repeat(open[1].length);
        kept.push('');
        continue;
      }
      kept.push(line.replace(/`[^`]*`/g, ''));
    } else {
      if (trimmed.startsWith(fence) && trimmed.slice(fence.length).trim() === '') {
        fence = null;
      }
      kept.push('');
    }
  }
  return kept.join('\n');
}

function resolveDocRoute(rawTarget, sourceFile) {
  const clean = rawTarget.split('#')[0].split('?')[0].trim();
  if (!clean) {
    return { kind: 'anchor' };
  }

  const isRootAbsolute = clean.startsWith('/');
  if (isRootAbsolute) {
    const publicAsset = path.join(PUBLIC_ASSETS_DIR, clean.slice(1));
    if (existsSync(publicAsset) && statSync(publicAsset).isFile()) {
      return { kind: 'asset', resolved: publicAsset };
    }
  }

  const basePath = isRootAbsolute
    ? path.join(DOCS_DIR, clean.slice(1))
    : path.resolve(path.dirname(sourceFile), clean);

  const candidates = [];
  if (clean.endsWith('/')) {
    candidates.push(path.join(basePath, 'index.md'));
  } else if (clean.endsWith('.md')) {
    candidates.push(basePath);
  } else {
    candidates.push(`${basePath}.md`, path.join(basePath, 'index.md'), basePath);
  }

  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return { kind: 'doc', resolved: candidate };
    }
  }
  return { kind: 'missing', resolved: basePath };
}

function isInsideInternal(targetPath) {
  const rel = path.relative(INTERNAL_DIR, targetPath);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function checkMarkdownFile(filePath) {
  const content = readFileSync(filePath, 'utf8');
  const parsed = parseFrontmatter(content);
  if (!parsed) {
    addError(filePath, 'missing YAML frontmatter block');
    return;
  }

  const { fields, body } = parsed;
  const isHome = path.relative(DOCS_DIR, filePath) === 'index.md' && fields.layout === 'home';
  const requiredFields = isHome
    ? ['doc_type', 'audience', 'status', 'owner', 'updated']
    : ['title', 'doc_type', 'audience', 'status', 'owner', 'updated'];

  for (const key of requiredFields) {
    if (!fields[key]) {
      addError(filePath, `missing required frontmatter field "${key}"`);
    }
  }

  if (fields.doc_type && !VALID_DOC_TYPES.has(fields.doc_type)) {
    addError(filePath, `invalid doc_type "${fields.doc_type}"`);
  }
  if (fields.audience && !VALID_AUDIENCES.has(fields.audience)) {
    addError(filePath, `invalid audience "${fields.audience}"`);
  }
  if (fields.status && !VALID_STATUSES.has(fields.status)) {
    addError(filePath, `invalid status "${fields.status}"`);
  }
  if (fields.updated && !DATE_RE.test(fields.updated)) {
    addError(filePath, `invalid updated date "${fields.updated}" (expected YYYY-MM-DD)`);
  }

  const expectedAudience = isInsideInternal(filePath) ? 'internal' : 'public';
  if (fields.audience && fields.audience !== expectedAudience) {
    addError(
      filePath,
      `audience "${fields.audience}" violates directory boundary (expected "${expectedAudience}")`,
    );
  }

  const stripped = stripCodeBlocks(body);

  const snippetRe = /^<<<\s+@\/([^\s{#]+)/gm;
  for (const match of stripped.matchAll(snippetRe)) {
    const snippetPath = path.join(DOCS_DIR, match[1]);
    if (!existsSync(snippetPath) || !statSync(snippetPath).isFile()) {
      addError(filePath, `broken VitePress snippet target "@/${match[1]}"`);
    }
  }

  const linkRe = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const match of stripped.matchAll(linkRe)) {
    const href = match[1];
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('#')
    ) {
      continue;
    }

    const result = resolveDocRoute(href, filePath);
    if (result.kind === 'missing') {
      addError(filePath, `broken link "${href}"`);
      continue;
    }

    if (
      expectedAudience === 'public' &&
      result.resolved &&
      isInsideInternal(result.resolved)
    ) {
      addError(filePath, `public document must not link to internal target "${href}"`);
    }
  }

  if (strictMode) {
    const matches = content.match(PLACEHOLDER_RE);
    if (matches) {
      const unique = [...new Set(matches)].join(', ');
      addError(filePath, `unresolved template placeholder(s): ${unique}`);
    }
  }
}

function checkOpenApi() {
  if (!existsSync(OPENAPI_PATH)) {
    addError(OPENAPI_PATH, 'OpenAPI specification file is missing');
    return;
  }
  const content = readFileSync(OPENAPI_PATH, 'utf8');
  if (!/^openapi:\s*["']?3\.1\.0["']?\s*$/m.test(content)) {
    addError(OPENAPI_PATH, 'must declare "openapi: 3.1.0"');
  }
  if (strictMode) {
    const matches = content.match(PLACEHOLDER_RE);
    if (matches) {
      const unique = [...new Set(matches)].join(', ');
      addError(OPENAPI_PATH, `unresolved template placeholder(s): ${unique}`);
    }
  }
}

function checkManifest() {
  if (!existsSync(MANIFEST_PATH)) {
    addError(MANIFEST_PATH, 'manifest file is missing');
    return;
  }
  const content = readFileSync(MANIFEST_PATH, 'utf8');
  const linkRe = /link:\s*['"]([^'"]+)['"]/g;
  for (const match of content.matchAll(linkRe)) {
    const link = match[1];
    const result = resolveDocRoute(link, path.join(DOCS_DIR, 'index.md'));
    if (result.kind !== 'doc') {
      addError(MANIFEST_PATH, `manifest link "${link}" does not resolve to a markdown file`);
    }
  }
}

function checkProjectMeta() {
  if (!existsSync(META_PATH)) {
    addError(META_PATH, 'project metadata file is missing');
    return;
  }
  const content = readFileSync(META_PATH, 'utf8');
  try {
    JSON.parse(content);
  } catch (err) {
    addError(META_PATH, `invalid JSON (${err.message})`);
    return;
  }
  if (strictMode) {
    const matches = content.match(PLACEHOLDER_RE);
    if (matches) {
      const unique = [...new Set(matches)].join(', ');
      addError(META_PATH, `unresolved template placeholder(s): ${unique}`);
    }
  }
}

const markdownFiles = collectMarkdownFiles(DOCS_DIR).sort();
for (const file of markdownFiles) {
  checkMarkdownFile(file);
}
checkOpenApi();
checkManifest();
checkProjectMeta();

if (errors.length > 0) {
  console.error(`Documentation check failed with ${errors.length} error(s):\n`);
  for (const err of errors) {
    console.error(`- ${err}`);
  }
  process.exit(1);
}

console.log(
  `Documentation check passed (${markdownFiles.length} markdown files, mode: ${strictMode ? 'strict' : 'standard'}).`,
);
