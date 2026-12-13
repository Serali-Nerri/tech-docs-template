import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  collectMarkdownFiles,
  findUnresolvedPlaceholders,
  loadManifest,
  parseFrontmatter,
  resolveDocRoute,
  stripCodeBlocks,
} from './lib/docs-core.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const HOME_FILE = path.resolve(DOCS_DIR, 'index.md');
const PUBLIC_ASSETS_DIR = path.join(DOCS_DIR, 'public');
const INTERNAL_DIR = path.join(DOCS_DIR, 'internal');
const MANIFEST_PATH = path.join(DOCS_DIR, '.vitepress', 'docs.manifest.json');
const META_PATH = path.join(DOCS_DIR, '.vitepress', 'project.meta.json');
const OPENAPI_PATH = path.join(PUBLIC_ASSETS_DIR, 'openapi.yaml');
const API_CONTRACT_LINK = '/04-reference/api-contract';
const API_CONTRACT_FILE = path.resolve(DOCS_DIR, '04-reference', 'api-contract.md');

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
const STATUS_ORDER = ['published', 'review', 'draft', 'template'];
const DYNAMIC_ROUTES = new Set(['/review']);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PLACEHOLDER_RE = /\{\{[A-Z0-9_]+\}\}/g;

const args = new Set(process.argv.slice(2));
const strictMode = args.has('--strict');

const errors = [];
const summary = {
  audienceCounts: { public: 0, internal: 0 },
  statusCounts: { published: 0, review: 0, draft: 0, template: 0 },
  placeholders: { tokens: 0, brackets: 0 },
  outgoingLinks: new Map(),
  incomingLinks: new Map(),
  contentFiles: [],
};

function addError(file, message) {
  const rel = path.relative(ROOT_DIR, file);
  errors.push(`${rel}: ${message}`);
}

function isInsideInternal(targetPath) {
  const rel = path.relative(INTERNAL_DIR, targetPath);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function ensureLinkNode(resolvedPath) {
  if (!summary.outgoingLinks.has(resolvedPath)) {
    summary.outgoingLinks.set(resolvedPath, new Set());
  }
  if (!summary.incomingLinks.has(resolvedPath)) {
    summary.incomingLinks.set(resolvedPath, new Set());
  }
}

function checkMarkdownFile(filePath) {
  const resolvedFile = path.resolve(filePath);
  ensureLinkNode(resolvedFile);

  const content = readFileSync(resolvedFile, 'utf8');
  const parsed = parseFrontmatter(content);
  if (!parsed) {
    addError(resolvedFile, 'missing YAML frontmatter block');
    return;
  }

  const { fields, body } = parsed;
  const isHome = resolvedFile === HOME_FILE && fields.layout === 'home';
  const requiredFields = isHome
    ? ['audience', 'status', 'owner', 'updated']
    : ['title', 'audience', 'status', 'owner', 'updated'];

  for (const key of requiredFields) {
    if (!fields[key]) {
      addError(resolvedFile, `missing required frontmatter field "${key}"`);
    }
  }

  if (fields.doc_type && !VALID_DOC_TYPES.has(fields.doc_type)) {
    addError(resolvedFile, `invalid doc_type "${fields.doc_type}"`);
  }
  if (fields.audience && !VALID_AUDIENCES.has(fields.audience)) {
    addError(resolvedFile, `invalid audience "${fields.audience}"`);
  }
  if (fields.status && !VALID_STATUSES.has(fields.status)) {
    addError(resolvedFile, `invalid status "${fields.status}"`);
  }
  if (fields.updated && !DATE_RE.test(fields.updated)) {
    addError(resolvedFile, `invalid updated date "${fields.updated}" (expected YYYY-MM-DD)`);
  }

  const expectedAudience = isInsideInternal(resolvedFile) ? 'internal' : 'public';
  if (fields.audience && fields.audience !== expectedAudience) {
    addError(
      resolvedFile,
      `audience "${fields.audience}" violates directory boundary (expected "${expectedAudience}")`,
    );
  }

  if (!isHome) {
    summary.contentFiles.push(resolvedFile);
    if (fields.audience && VALID_AUDIENCES.has(fields.audience)) {
      summary.audienceCounts[fields.audience] += 1;
    }
    if (fields.status && VALID_STATUSES.has(fields.status)) {
      summary.statusCounts[fields.status] += 1;
    }
  }

  const stripped = stripCodeBlocks(body);

  const snippetRe = /^<<<\s+@\/([^\s{#]+)/gm;
  for (const match of stripped.matchAll(snippetRe)) {
    const snippetPath = path.join(DOCS_DIR, match[1]);
    if (!existsSync(snippetPath) || !statSync(snippetPath).isFile()) {
      addError(resolvedFile, `broken VitePress snippet target "@/${match[1]}"`);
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
      href.startsWith('#') ||
      DYNAMIC_ROUTES.has(href)
    ) {
      continue;
    }

    const result = resolveDocRoute(href, resolvedFile, DOCS_DIR, PUBLIC_ASSETS_DIR);
    if (result.kind === 'missing') {
      addError(resolvedFile, `broken link "${href}"`);
      continue;
    }

    if (
      expectedAudience === 'public' &&
      result.resolved &&
      isInsideInternal(result.resolved)
    ) {
      addError(resolvedFile, `public document must not link to internal target "${href}"`);
    }

    if (result.kind === 'doc' && !match[0].startsWith('!')) {
      const targetFile = path.resolve(result.resolved);
      if (targetFile !== resolvedFile) {
        ensureLinkNode(targetFile);
        summary.outgoingLinks.get(resolvedFile).add(targetFile);
        summary.incomingLinks.get(targetFile).add(resolvedFile);
      }
    }
  }

  const found = findUnresolvedPlaceholders(content);
  summary.placeholders.tokens += found.tokens.length;
  summary.placeholders.brackets += found.brackets.length;

  if (strictMode) {
    if (found.tokens.length > 0) {
      const unique = [...new Set(found.tokens)].join(', ');
      addError(resolvedFile, `unresolved template placeholder(s): ${unique}`);
    }
    if (found.brackets.length > 0) {
      const unique = [...new Set(found.brackets)].join(', ');
      addError(resolvedFile, `unresolved bracket placeholder(s): ${unique}`);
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
  const matches = content.match(PLACEHOLDER_RE);
  if (matches) {
    summary.placeholders.tokens += matches.length;
    if (strictMode) {
      const unique = [...new Set(matches)].join(', ');
      addError(OPENAPI_PATH, `unresolved template placeholder(s): ${unique}`);
    }
  }
}

function checkManifest(markdownFiles) {
  if (!existsSync(MANIFEST_PATH)) {
    addError(MANIFEST_PATH, 'manifest file is missing');
    return { hasApiContract: false };
  }

  let manifest;
  try {
    manifest = loadManifest(ROOT_DIR);
  } catch (err) {
    addError(MANIFEST_PATH, `invalid JSON (${err.message})`);
    return { hasApiContract: false };
  }

  for (const navItem of manifest.nav ?? []) {
    if (typeof navItem.link !== 'string' || DYNAMIC_ROUTES.has(navItem.link)) {
      continue;
    }
    const result = resolveDocRoute(navItem.link, HOME_FILE, DOCS_DIR, PUBLIC_ASSETS_DIR);
    if (result.kind !== 'doc') {
      addError(MANIFEST_PATH, `manifest link "${navItem.link}" does not resolve to a markdown file`);
    }
  }

  const registeredFiles = new Set();
  let hasApiContract = false;

  for (const section of manifest.sections ?? []) {
    for (const item of section.items ?? []) {
      if (typeof item.link !== 'string') {
        continue;
      }
      if (item.link === API_CONTRACT_LINK) {
        hasApiContract = true;
      }
      if (DYNAMIC_ROUTES.has(item.link)) {
        continue;
      }
      const result = resolveDocRoute(item.link, HOME_FILE, DOCS_DIR, PUBLIC_ASSETS_DIR);
      if (result.kind !== 'doc') {
        addError(MANIFEST_PATH, `manifest link "${item.link}" does not resolve to a markdown file`);
        continue;
      }
      const resolvedTarget = path.resolve(result.resolved);
      registeredFiles.add(resolvedTarget);
      if (resolvedTarget === API_CONTRACT_FILE) {
        hasApiContract = true;
      }
    }
  }

  for (const file of markdownFiles) {
    const resolvedFile = path.resolve(file);
    if (resolvedFile === HOME_FILE) {
      continue;
    }
    if (!registeredFiles.has(resolvedFile)) {
      addError(
        resolvedFile,
        'unregistered orphan page (add to docs/.vitepress/docs.manifest.json)',
      );
    }
  }

  return { hasApiContract };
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
  const matches = content.match(PLACEHOLDER_RE);
  if (matches) {
    summary.placeholders.tokens += matches.length;
    if (strictMode) {
      const unique = [...new Set(matches)].join(', ');
      addError(META_PATH, `unresolved template placeholder(s): ${unique}`);
    }
  }
}

function printReviewSummary() {
  const statusLine = STATUS_ORDER.map(
    (status) => `${status}=${summary.statusCounts[status]}`,
  ).join(', ');
  const isolated = summary.contentFiles
    .filter(
      (file) =>
        summary.incomingLinks.get(file).size === 0 &&
        summary.outgoingLinks.get(file).size === 0,
    )
    .map((file) => path.relative(ROOT_DIR, file))
    .sort();

  console.log('');
  console.log('Review summary:');
  console.log(
    `  Chapters by audience: public=${summary.audienceCounts.public}, internal=${summary.audienceCounts.internal}`,
  );
  console.log(`  Status counts: ${statusLine}`);
  console.log(
    `  Unresolved placeholders: tokens=${summary.placeholders.tokens}, brackets=${summary.placeholders.brackets}`,
  );
  console.log(`  Isolated pages: ${isolated.length > 0 ? isolated.join(', ') : 'none'}`);
}

const markdownFiles = collectMarkdownFiles(DOCS_DIR).sort();
for (const file of markdownFiles) {
  checkMarkdownFile(file);
}
const { hasApiContract } = checkManifest(markdownFiles);
if (hasApiContract) {
  checkOpenApi();
}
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
printReviewSummary();
