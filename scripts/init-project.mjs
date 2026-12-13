import {
  existsSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectMarkdownFiles, loadManifest, resolveDocRoute } from './lib/docs-core.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const HOME_FILE = path.resolve(DOCS_DIR, 'index.md');
const PUBLIC_ASSETS_DIR = path.join(DOCS_DIR, 'public');
const MANIFEST_PATH = path.join(DOCS_DIR, '.vitepress', 'docs.manifest.json');
const META_PATH = path.join(DOCS_DIR, '.vitepress', 'project.meta.json');
const OPENAPI_PATH = path.join(PUBLIC_ASSETS_DIR, 'openapi.yaml');
const README_PATH = path.join(ROOT_DIR, 'README.md');
const API_CONTRACT_LINK = '/04-reference/api-contract';

const VALID_PROFILES = new Set(['full', 'service', 'cli', 'library']);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const FRONTMATTER_RE = /^(---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/;
const INLINE_CODE_SPLIT_RE = /(`+[^`]*`+)/g;
const MARKDOWN_LINK_RE = /(!?\[([^\]]*)\]\()([^)\s]+)((?:\s+"[^"]*")?\))/g;
const TABLE_SEPARATOR_RE = /^\s*\|(?:\s*:?-{3,}:?\s*\|)+\s*$/;

const USAGE = `Usage: node scripts/init-project.mjs [options]

Options:
  --name <string>      Project name (replaces {{PROJECT_NAME}})
  --version <semver>   Project version (replaces {{VERSION}})
  --org <string>       Organization name (replaces {{ORG_NAME}})
  --repo <url>         Repository URL (replaces {{REPO_URL}})
  --summary <string>   One-line project summary (replaces {{PROJECT_SUMMARY}})
  --owner <string>     Default documentation owner (replaces {{OWNER}})
  --profile <name>     Project profile: full | service | cli | library (default: full)
  --date <YYYY-MM-DD>  Document updated date (defaults to today in UTC)
  --help, -h           Show this help message
`;

function parseArgs(argv) {
  const options = {
    name: undefined,
    version: undefined,
    org: undefined,
    repo: undefined,
    summary: undefined,
    owner: undefined,
    profile: undefined,
    date: undefined,
    explicitDate: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }

    const eqIndex = arg.indexOf('=');
    const flag = eqIndex === -1 ? arg : arg.slice(0, eqIndex);
    const value = eqIndex === -1 ? argv[i + 1] : arg.slice(eqIndex + 1);

    if (eqIndex === -1) {
      i += 1;
    }
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`Missing value for option "${flag}"`);
    }

    switch (flag) {
      case '--name':
        options.name = value;
        break;
      case '--version':
        if (!SEMVER_RE.test(value)) {
          throw new Error(`Invalid --version "${value}" (expected semver such as 1.0.0)`);
        }
        options.version = value;
        break;
      case '--org':
        options.org = value;
        break;
      case '--repo':
        options.repo = value;
        break;
      case '--summary':
        options.summary = value;
        break;
      case '--owner':
        options.owner = value;
        break;
      case '--profile':
        if (!VALID_PROFILES.has(value)) {
          throw new Error(
            `Invalid --profile "${value}" (expected one of: ${[...VALID_PROFILES].join(', ')})`,
          );
        }
        options.profile = value;
        break;
      case '--date':
        if (!DATE_RE.test(value)) {
          throw new Error(`Invalid --date "${value}" (expected YYYY-MM-DD)`);
        }
        options.date = value;
        options.explicitDate = true;
        break;
      default:
        throw new Error(`Unknown option "${flag}"`);
    }
  }

  if (!options.date) {
    options.date = new Date().toISOString().slice(0, 10);
  }
  return options;
}

function writeAtomicIfChanged(filePath, nextContent) {
  const prevContent = existsSync(filePath) ? readFileSync(filePath, 'utf8') : null;
  if (prevContent === nextContent) {
    return false;
  }
  const tmpPath = `${filePath}.tmp.${process.pid}`;
  writeFileSync(tmpPath, nextContent, 'utf8');
  renameSync(tmpPath, filePath);
  return true;
}

function normalizeLink(raw) {
  return raw.split('#')[0].split('?')[0].trim();
}

function getTopFolderPrefix(link) {
  const segments = normalizeLink(link).replace(/^\/+/, '').split('/').filter(Boolean);
  return segments.length > 0 ? `/${segments[0]}/` : '/';
}

function findSurvivingFolderEntry(link, keptSections) {
  const prefix = getTopFolderPrefix(link);
  for (const section of keptSections) {
    for (const item of section.items) {
      if (typeof item.link === 'string' && item.link.startsWith(prefix)) {
        return item.link;
      }
    }
  }
  return null;
}

function isExternalOrAnchorHref(href) {
  return (
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('#')
  );
}

function isPrunedTarget(href, sourceFile, prunedLinkSet, prunedFileSet) {
  if (isExternalOrAnchorHref(href)) {
    return false;
  }
  const clean = normalizeLink(href);
  if (prunedLinkSet.has(clean)) {
    return true;
  }
  const resolved = resolveDocRoute(href, sourceFile, DOCS_DIR, PUBLIC_ASSETS_DIR);
  if (
    (resolved.kind === 'doc' || resolved.kind === 'asset') &&
    prunedFileSet.has(path.resolve(resolved.resolved))
  ) {
    return true;
  }
  return false;
}

function planProfilePrune(profile) {
  const manifest = loadManifest(ROOT_DIR);
  const keptSections = [];
  const keptLinkSet = new Set();
  const prunedLinkSet = new Set();
  const prunedFileSet = new Set();
  const filesToDelete = [];

  for (const section of manifest.sections ?? []) {
    const keptItems = [];
    for (const item of section.items ?? []) {
      const included = Array.isArray(item.profiles) ? item.profiles.includes(profile) : true;
      if (included) {
        keptItems.push(item);
        if (typeof item.link === 'string') {
          keptLinkSet.add(normalizeLink(item.link));
        }
      } else if (typeof item.link === 'string') {
        const cleanLink = normalizeLink(item.link);
        prunedLinkSet.add(cleanLink);
        const route = resolveDocRoute(cleanLink, HOME_FILE, DOCS_DIR, PUBLIC_ASSETS_DIR);
        if (route.kind === 'doc') {
          const resolvedFile = path.resolve(route.resolved);
          prunedFileSet.add(resolvedFile);
          filesToDelete.push(resolvedFile);
        }
      }
    }
    if (keptItems.length > 0) {
      keptSections.push({ ...section, items: keptItems });
    }
  }

  const nextNav = [];
  for (const navItem of manifest.nav ?? []) {
    if (typeof navItem.link === 'string' && prunedLinkSet.has(normalizeLink(navItem.link))) {
      const replacement = findSurvivingFolderEntry(navItem.link, keptSections);
      if (replacement) {
        nextNav.push({ ...navItem, link: replacement });
      }
      continue;
    }
    nextNav.push(navItem);
  }

  const apiContractPruned = !keptLinkSet.has(API_CONTRACT_LINK);
  if (apiContractPruned && existsSync(OPENAPI_PATH)) {
    const resolvedOpenApi = path.resolve(OPENAPI_PATH);
    prunedLinkSet.add('/openapi.yaml');
    prunedFileSet.add(resolvedOpenApi);
    filesToDelete.push(resolvedOpenApi);
  }

  return {
    nextManifest: { nav: nextNav, sections: keptSections },
    keptSections,
    prunedLinkSet,
    prunedFileSet,
    filesToDelete,
  };
}

function rewriteHomeFrontmatter(content, prunePlan) {
  const match = content.match(FRONTMATTER_RE);
  if (!match) {
    return content;
  }

  const lines = match[2].split(/\r?\n/);
  const output = [];
  let i = 0;

  while (i < lines.length) {
    const itemStart = lines[i].match(/^(\s*)-\s+/);
    if (!itemStart) {
      output.push(lines[i]);
      i += 1;
      continue;
    }

    const itemIndent = itemStart[1].length;
    const block = [lines[i]];
    let j = i + 1;
    while (j < lines.length) {
      const candidate = lines[j];
      if (candidate.trim() === '') {
        let nextNonBlank = j + 1;
        while (nextNonBlank < lines.length && lines[nextNonBlank].trim() === '') {
          nextNonBlank += 1;
        }
        if (nextNonBlank < lines.length) {
          const nextIndent = lines[nextNonBlank].length - lines[nextNonBlank].trimStart().length;
          if (nextIndent > itemIndent) {
            block.push(candidate);
            j += 1;
            continue;
          }
        }
        break;
      }
      const indent = candidate.length - candidate.trimStart().length;
      if (indent > itemIndent) {
        block.push(candidate);
        j += 1;
      } else {
        break;
      }
    }

    let dropBlock = false;
    const updatedBlock = block.map((line) => {
      const linkMatch = line.match(/^(\s*link:\s*)(['"]?)([^'"\s]+)\2(\s*)$/);
      if (!linkMatch) {
        return line;
      }
      const href = linkMatch[3];
      if (!isPrunedTarget(href, HOME_FILE, prunePlan.prunedLinkSet, prunePlan.prunedFileSet)) {
        return line;
      }
      const replacement = findSurvivingFolderEntry(href, prunePlan.keptSections);
      if (!replacement) {
        dropBlock = true;
        return line;
      }
      return `${linkMatch[1]}${linkMatch[2]}${replacement}${linkMatch[2]}${linkMatch[4]}`;
    });

    if (!dropBlock) {
      output.push(...updatedBlock);
    }
    i = j;
  }

  return `${match[1]}${output.join('\n')}${match[3]}${content.slice(match[0].length)}`;
}

function classifyLineLinks(line, sourceFile, prunePlan) {
  let prunedCount = 0;
  let keptCount = 0;
  const segments = line.split(INLINE_CODE_SPLIT_RE);

  for (let idx = 0; idx < segments.length; idx += 2) {
    for (const match of segments[idx].matchAll(MARKDOWN_LINK_RE)) {
      if (match[1].startsWith('!')) {
        continue;
      }
      const href = match[3];
      if (isPrunedTarget(href, sourceFile, prunePlan.prunedLinkSet, prunePlan.prunedFileSet)) {
        prunedCount += 1;
      } else {
        keptCount += 1;
      }
    }
  }
  return { prunedCount, keptCount };
}

function stripPrunedInlineLinks(line, sourceFile, prunePlan) {
  const segments = line.split(INLINE_CODE_SPLIT_RE);
  return segments
    .map((segment, idx) => {
      if (idx % 2 === 1) {
        return segment;
      }
      return segment.replace(MARKDOWN_LINK_RE, (full, prefix, label, href) => {
        if (prefix.startsWith('!')) {
          return full;
        }
        if (isPrunedTarget(href, sourceFile, prunePlan.prunedLinkSet, prunePlan.prunedFileSet)) {
          return label;
        }
        return full;
      });
    })
    .join('');
}

function rewriteMarkdownPrunedLinks(content, sourceFile, prunePlan) {
  if (prunePlan.prunedLinkSet.size === 0 && prunePlan.prunedFileSet.size === 0) {
    return content;
  }

  let updated = content;
  if (path.resolve(sourceFile) === HOME_FILE) {
    updated = rewriteHomeFrontmatter(updated, prunePlan);
  }

  const fmMatch = updated.match(FRONTMATTER_RE);
  const head = fmMatch ? fmMatch[0] : '';
  const body = fmMatch ? updated.slice(head.length) : updated;

  const lines = body.split(/\r?\n/);
  const output = [];
  let fence = null;

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (!fence) {
      const open = trimmed.match(/^(`{3,}|~{3,})/);
      if (open) {
        fence = { char: open[1][0], length: open[1].length };
        output.push(line);
        continue;
      }

      const trimmedBoth = line.trim();
      const isTableRow =
        trimmedBoth.startsWith('|') && trimmedBoth.endsWith('|') && !TABLE_SEPARATOR_RE.test(line);
      if (isTableRow) {
        const { prunedCount, keptCount } = classifyLineLinks(line, sourceFile, prunePlan);
        if (prunedCount > 0 && keptCount === 0) {
          continue;
        }
      }

      output.push(stripPrunedInlineLinks(line, sourceFile, prunePlan));
    } else {
      const closeRe = new RegExp(`^${fence.char}{${fence.length},}\\s*$`);
      if (closeRe.test(trimmed)) {
        fence = null;
      }
      output.push(line);
    }
  }

  return `${head}${output.join('\n')}`;
}

function updateFrontmatterLifecycle(content, date, forceDate) {
  const match = content.match(FRONTMATTER_RE);
  if (!match) {
    return content;
  }
  let fm = match[2];
  const wasTemplate = /^status:\s*["']?template["']?\s*$/m.test(fm);
  if (wasTemplate) {
    fm = fm.replace(/^status:\s*["']?template["']?\s*$/m, 'status: draft');
  }
  if (wasTemplate || forceDate) {
    fm = fm.replace(/^updated:\s*["']?\d{4}-\d{2}-\d{2}["']?\s*$/m, `updated: "${date}"`);
  }
  return `${match[1]}${fm}${match[3]}${content.slice(match[0].length)}`;
}

function removeEmptyParentDirs(filePath) {
  let dir = path.dirname(filePath);
  while (dir.startsWith(`${DOCS_DIR}${path.sep}`) && dir !== DOCS_DIR) {
    if (existsSync(dir) && readdirSync(dir).length === 0) {
      rmdirSync(dir);
      dir = path.dirname(dir);
    } else {
      break;
    }
  }
}

let options;
try {
  options = parseArgs(process.argv.slice(2));
} catch (err) {
  console.error(`Error: ${err.message}\n`);
  console.error(USAGE);
  process.exit(1);
}

if (options.help) {
  console.log(USAGE);
  process.exit(0);
}

const currentMeta = JSON.parse(readFileSync(META_PATH, 'utf8'));
const nextMeta = {
  name: options.name ?? currentMeta.name,
  version: options.version ?? currentMeta.version,
  tagline: options.summary ?? currentMeta.tagline,
  description: options.summary ?? currentMeta.description,
  repoUrl: options.repo ?? currentMeta.repoUrl,
  owner: options.owner ?? currentMeta.owner,
  orgName: options.org ?? currentMeta.orgName,
};

const replacements = [
  ['{{PROJECT_NAME}}', options.name],
  ['{{VERSION}}', options.version],
  ['{{ORG_NAME}}', options.org],
  ['{{REPO_URL}}', options.repo],
  ['{{PROJECT_SUMMARY}}', options.summary],
  ['{{OWNER}}', options.owner],
].filter(([, val]) => val !== undefined);

const prunePlan =
  options.profile && options.profile !== 'full' ? planProfilePrune(options.profile) : null;

const modified = [];
const removed = [];

if (writeAtomicIfChanged(META_PATH, `${JSON.stringify(nextMeta, null, 2)}\n`)) {
  modified.push(META_PATH);
}

const textTargets = collectMarkdownFiles(DOCS_DIR).filter(
  (filePath) => !prunePlan?.prunedFileSet.has(path.resolve(filePath)),
);
if (existsSync(OPENAPI_PATH) && !prunePlan?.prunedFileSet.has(path.resolve(OPENAPI_PATH))) {
  textTargets.push(OPENAPI_PATH);
}
if (existsSync(README_PATH)) {
  textTargets.push(README_PATH);
}

// Rewrite surviving markdown links while pruned files still exist on disk for exact route resolution.
for (const filePath of textTargets.sort()) {
  let content = readFileSync(filePath, 'utf8');
  for (const [token, value] of replacements) {
    content = content.replaceAll(token, value);
  }
  if (filePath.endsWith('.md') && filePath.startsWith(DOCS_DIR)) {
    if (prunePlan) {
      content = rewriteMarkdownPrunedLinks(content, filePath, prunePlan);
    }
    content = updateFrontmatterLifecycle(content, options.date, options.explicitDate);
  }
  if (writeAtomicIfChanged(filePath, content)) {
    modified.push(filePath);
  }
}

if (prunePlan) {
  if (writeAtomicIfChanged(MANIFEST_PATH, `${JSON.stringify(prunePlan.nextManifest, null, 2)}\n`)) {
    modified.push(MANIFEST_PATH);
  }
  for (const targetFile of prunePlan.filesToDelete) {
    if (existsSync(targetFile)) {
      unlinkSync(targetFile);
      removeEmptyParentDirs(targetFile);
      removed.push(targetFile);
    }
  }
}

const summarySuffix = removed.length > 0 ? `, ${removed.length} file(s) pruned` : '';
console.log(
  `Initialized project metadata (${modified.length} file(s) updated${summarySuffix}, ${textTargets.length + 1} scanned).`,
);
for (const filePath of modified) {
  console.log(`- updated: ${path.relative(ROOT_DIR, filePath)}`);
}
for (const filePath of removed) {
  console.log(`- pruned: ${path.relative(ROOT_DIR, filePath)}`);
}
