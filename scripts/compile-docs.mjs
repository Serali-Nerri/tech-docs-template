import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileDocumentation, resolveBuildAudience } from './lib/docs-core.mjs';
import { renderStandaloneHtml } from './lib/render-html.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VALID_FORMATS = new Set(['both', 'html', 'md']);

function parseArgs(argv) {
  let rawAudience = process.env.DOCS_AUDIENCE;
  let format = 'both';

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--audience' && argv[i + 1]) {
      rawAudience = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--audience=')) {
      rawAudience = arg.slice('--audience='.length);
    } else if (arg === '--format' && argv[i + 1]) {
      format = argv[i + 1].trim().toLowerCase();
      i += 1;
    } else if (arg.startsWith('--format=')) {
      format = arg.slice('--format='.length).trim().toLowerCase();
    } else {
      throw new Error(`Unknown or incomplete option "${arg}"`);
    }
  }

  if (!VALID_FORMATS.has(format)) {
    throw new Error(`Invalid --format "${format}" (expected one of: both, html, md)`);
  }

  return {
    audience: resolveBuildAudience(rawAudience),
    format,
  };
}

function formatByteSize(bytes) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

let options;
try {
  options = parseArgs(process.argv.slice(2));
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}

const outDir = path.join(ROOT_DIR, 'dist-review');
mkdirSync(outDir, { recursive: true });

const baseName = options.audience === 'public' ? 'spec-public' : 'spec-all';
const emitHtml = options.format === 'both' || options.format === 'html';
const emitMd = options.format === 'both' || options.format === 'md';

let primaryCompiled = null;
const outputs = [];

if (emitHtml) {
  const htmlCompiled = compileDocumentation({
    rootDir: ROOT_DIR,
    audience: options.audience,
    mode: 'html',
  });
  const html = await renderStandaloneHtml({
    rootDir: ROOT_DIR,
    compiled: htmlCompiled,
  });
  const htmlPath = path.join(outDir, `${baseName}.html`);
  writeFileSync(htmlPath, html, 'utf8');
  primaryCompiled = htmlCompiled;
  outputs.push({
    path: path.relative(ROOT_DIR, htmlPath),
    size: formatByteSize(Buffer.byteLength(html, 'utf8')),
  });
}

if (emitMd) {
  const mdCompiled = compileDocumentation({
    rootDir: ROOT_DIR,
    audience: options.audience,
    mode: 'markdown',
  });
  const mdPath = path.join(outDir, `${baseName}.md`);
  writeFileSync(mdPath, mdCompiled.markdown, 'utf8');
  primaryCompiled ??= mdCompiled;
  outputs.push({
    path: path.relative(ROOT_DIR, mdPath),
    size: formatByteSize(Buffer.byteLength(mdCompiled.markdown, 'utf8')),
  });
}

const statusSummary = Object.entries(primaryCompiled.totals.statusCounts)
  .map(([status, count]) => `${status}=${count}`)
  .join(', ');

const [primaryOutput, ...secondaryOutputs] = outputs;
console.log(
  [
    `Compiled ${primaryOutput.path} (${primaryOutput.size})`,
    `audience=${primaryCompiled.audience}`,
    `chapters=${primaryCompiled.totals.chapters}`,
    `words=${primaryCompiled.totals.words}`,
    `status=[${statusSummary}]`,
    `unresolved_placeholders=${primaryCompiled.totals.placeholders}`,
  ].join(' | '),
);

for (const extra of secondaryOutputs) {
  console.log(`Also wrote ${extra.path} (${extra.size})`);
}
