import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileDocumentation, resolveBuildAudience } from '../scripts/lib/docs-core.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export default {
  paths() {
    const audience = resolveBuildAudience(process.env.DOCS_AUDIENCE);
    const compiled = compileDocumentation({
      rootDir: ROOT_DIR,
      audience,
      mode: 'vitepress',
    });
    return [
      {
        params: { view: 'review' },
        content: compiled.markdown,
      },
    ];
  },
};
