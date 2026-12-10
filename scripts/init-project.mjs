import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const META_PATH = path.join(DOCS_DIR, '.vitepress', 'project.meta.json');
const OPENAPI_PATH = path.join(DOCS_DIR, 'public', 'openapi.yaml');
const README_PATH = path.join(ROOT_DIR, 'README.md');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const USAGE = `Usage: node scripts/init-project.mjs [options]

Options:
  --name <string>      Project name (replaces {{PROJECT_NAME}})
  --org <string>       Organization name (replaces {{ORG_NAME}})
  --repo <url>         Repository URL (replaces {{REPO_URL}})
  --summary <string>   One-line project summary (replaces {{PROJECT_SUMMARY}})
  --owner <string>     Default documentation owner (replaces {{OWNER}})
  --date <YYYY-MM-DD>  Document updated date (defaults to today in UTC)
  --help, -h           Show this help message
`;

function parseArgs(argv) {
  const options = {
    name: undefined,
    org: undefined,
    repo: undefined,
    summary: undefined,
    owner: undefined,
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

function updateFrontmatterLifecycle(content, date, forceDate) {
  const match = content.match(/^(---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/);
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
  tagline: options.summary ?? currentMeta.tagline,
  description: options.summary ?? currentMeta.description,
  repoUrl: options.repo ?? currentMeta.repoUrl,
  owner: options.owner ?? currentMeta.owner,
  orgName: options.org ?? currentMeta.orgName,
};

const replacements = [
  ['{{PROJECT_NAME}}', options.name],
  ['{{ORG_NAME}}', options.org],
  ['{{REPO_URL}}', options.repo],
  ['{{PROJECT_SUMMARY}}', options.summary],
  ['{{OWNER}}', options.owner],
].filter(([, val]) => val !== undefined);

const modified = [];

if (writeAtomicIfChanged(META_PATH, `${JSON.stringify(nextMeta, null, 2)}\n`)) {
  modified.push(META_PATH);
}

const textTargets = [...collectMarkdownFiles(DOCS_DIR)];
if (existsSync(OPENAPI_PATH)) {
  textTargets.push(OPENAPI_PATH);
}
if (existsSync(README_PATH)) {
  textTargets.push(README_PATH);
}

for (const filePath of textTargets.sort()) {
  let content = readFileSync(filePath, 'utf8');
  for (const [token, value] of replacements) {
    content = content.replaceAll(token, value);
  }
  if (filePath.endsWith('.md') && filePath.startsWith(DOCS_DIR)) {
    content = updateFrontmatterLifecycle(content, options.date, options.explicitDate);
  }
  if (writeAtomicIfChanged(filePath, content)) {
    modified.push(filePath);
  }
}

console.log(`Initialized project metadata (${modified.length} file(s) updated, ${textTargets.length + 1} scanned).`);
for (const filePath of modified) {
  console.log(`- ${path.relative(ROOT_DIR, filePath)}`);
}
