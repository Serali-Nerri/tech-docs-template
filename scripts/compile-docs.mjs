import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileDocumentation, resolveBuildAudience } from './lib/docs-core.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseAudienceArg(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--audience' && argv[i + 1]) {
      return argv[i + 1];
    }
    if (arg.startsWith('--audience=')) {
      return arg.slice('--audience='.length);
    }
  }
  return process.env.DOCS_AUDIENCE;
}

const audience = resolveBuildAudience(parseAudienceArg(process.argv.slice(2)));
const compiled = compileDocumentation({
  rootDir: ROOT_DIR,
  audience,
  mode: 'markdown',
});

const outDir = path.join(ROOT_DIR, 'dist-review');
mkdirSync(outDir, { recursive: true });

const fileName = audience === 'public' ? 'spec-public.md' : 'spec-all.md';
const outPath = path.join(outDir, fileName);
writeFileSync(outPath, compiled.markdown, 'utf8');

const statusSummary = Object.entries(compiled.totals.statusCounts)
  .map(([status, count]) => `${status}=${count}`)
  .join(', ');

console.log(
  [
    `Compiled ${path.relative(ROOT_DIR, outPath)}`,
    `audience=${compiled.audience}`,
    `chapters=${compiled.totals.chapters}`,
    `words=${compiled.totals.words}`,
    `status=[${statusSummary}]`,
    `unresolved_placeholders=${compiled.totals.placeholders}`,
  ].join(' | '),
);
