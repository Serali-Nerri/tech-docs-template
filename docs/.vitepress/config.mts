import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withMermaid } from 'vitepress-plugin-mermaid';
import { wrapTables } from '../../scripts/lib/markdown.mjs';
import {
  getNav,
  getOutDir,
  getSidebar,
  getSrcExclude,
  resolveBuildAudience,
} from './manifest';

interface RawProjectMeta {
  name: string;
  version: string;
  tagline: string;
  description: string;
  repoUrl: string;
  owner: string;
  orgName: string;
}

const PLACEHOLDER_RE = /\{\{[A-Z0-9_]+\}\}/;
const DOCS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function resolveField(value: string, fallback: string): string {
  return !value || PLACEHOLDER_RE.test(value) ? fallback : value;
}

function loadProjectMeta(): RawProjectMeta {
  const metaPath = new URL('./project.meta.json', import.meta.url);
  const raw = JSON.parse(readFileSync(metaPath, 'utf8')) as RawProjectMeta;
  return {
    name: resolveField(raw.name, 'Project Docs'),
    version: resolveField(raw.version, '0.1.0'),
    tagline: resolveField(raw.tagline, 'Engineering and delivery documentation for software systems.'),
    description: resolveField(raw.description, 'Engineering and delivery documentation for software systems.'),
    repoUrl: resolveField(raw.repoUrl, ''),
    owner: resolveField(raw.owner, 'Engineering Team'),
    orgName: resolveField(raw.orgName, 'Engineering'),
  };
}

function interpolatePlaceholders(source: string, projectMeta: RawProjectMeta): string {
  const tokens: Record<string, string> = {
    '{{PROJECT_NAME}}': projectMeta.name,
    '{{PROJECT_SUMMARY}}': projectMeta.tagline,
    '{{ORG_NAME}}': projectMeta.orgName,
    '{{OWNER}}': projectMeta.owner,
    '{{REPO_URL}}': projectMeta.repoUrl || 'https://github.com/org/project',
    '{{VERSION}}': projectMeta.version,
  };
  let out = source;
  for (const [token, value] of Object.entries(tokens)) {
    out = out.replaceAll(token, value);
  }
  return out;
}

const audience = resolveBuildAudience(process.env.DOCS_AUDIENCE);
const meta = loadProjectMeta();

const socialLinks = meta.repoUrl.startsWith('https://')
  ? [{ icon: 'github' as const, link: meta.repoUrl }]
  : [];

export default withMermaid({
  title: meta.name,
  description: meta.description,
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: false,
  srcExclude: getSrcExclude(audience),
  outDir: getOutDir(audience),

  markdown: {
    math: true,
    config(md) {
      md.use(wrapTables);
      const baseRender = md.render.bind(md);
      md.render = (src, env) => baseRender(interpolatePlaceholders(src, meta), env);
    },
  },

  transformPageData(pageData) {
    if (pageData.relativePath === 'review.md') {
      pageData.title =
        audience === 'public'
          ? `${meta.name} External Delivery Review`
          : `${meta.name} Full Review Document`;
    } else if (PLACEHOLDER_RE.test(pageData.title)) {
      pageData.title = meta.name;
    }
    const hero = pageData.frontmatter.hero as Record<string, string> | undefined;
    if (hero) {
      if (typeof hero.name === 'string' && PLACEHOLDER_RE.test(hero.name)) {
        hero.name = meta.name;
      }
      if (typeof hero.tagline === 'string' && PLACEHOLDER_RE.test(hero.tagline)) {
        hero.tagline = meta.tagline;
      }
    }
  },

  vite: {
    plugins: [
      {
        name: 'reload-review-on-doc-change',
        handleHotUpdate({ file, server }) {
          const resolvedFile = path.resolve(file);
          if (
            resolvedFile.startsWith(`${DOCS_DIR}${path.sep}`) &&
            resolvedFile.endsWith('.md') &&
            !resolvedFile.endsWith('[view].md')
          ) {
            server.ws.send({ type: 'full-reload' });
          }
        },
      },
    ],
  },

  themeConfig: {
    siteTitle: meta.name,
    nav: getNav(audience),
    sidebar: getSidebar(audience),
    search: {
      provider: 'local',
    },
    outline: {
      level: [2, 3],
    },
    socialLinks,
    footer: {
      message: audience === 'public' ? 'External Delivery Documentation' : 'Engineering and Delivery Documentation',
      copyright: `${meta.orgName} · Maintained by ${meta.owner}`,
    },
  },

  mermaid: {},
  mermaidPlugin: {
    class: 'mermaid-diagram',
  },
});
