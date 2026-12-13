import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const TOKEN_TEST_RE = /\{\{[A-Z0-9_]+\}\}/;
const TOKEN_GLOBAL_RE = /\{\{[A-Z0-9_]+\}\}/g;
const BRACKET_PLACEHOLDER_RE = /\[(?:Replace with [^\]]+|YYYY-MM-DD|TBD|TODO[^\]]*)\]/g;
const DYNAMIC_ROUTE_RE = /^\[.+\]\.md$/;
const HTTP_METHOD_RE = /^(get|post|put|patch|delete):\s*(?:#.*)?$/i;
const SNIPPET_LINE_RE = /^<<<\s+@\/([^\s{#]+)(?:[^\n]*)$/;
const ATX_HEADING_RE = /^(#{1,6})(\s+.*)$/;
const INLINE_CODE_SPLIT_RE = /(`+[^`]*`+)/g;
const MARKDOWN_LINK_RE = /(!?\[[^\]]*\]\()([^)\s]+)((?:\s+"[^"]*")?\))/g;

const CANONICAL_STATUS_ORDER = ['published', 'review', 'draft', 'template'];

const EXT_TO_LANG = {
  '.js': 'js',
  '.mjs': 'js',
  '.cjs': 'js',
  '.ts': 'ts',
  '.mts': 'ts',
  '.json': 'json',
  '.yaml': 'yaml',
  '.yml': 'yaml',
  '.sh': 'bash',
  '.bash': 'bash',
  '.sql': 'sql',
  '.md': 'md',
  '.css': 'css',
  '.html': 'html',
  '.xml': 'xml',
  '.toml': 'toml',
  '.env': 'dotenv',
};

export function resolveBuildAudience(raw) {
  return typeof raw === 'string' && raw.trim().toLowerCase() === 'public' ? 'public' : 'all';
}

function resolveField(value, fallback) {
  return typeof value !== 'string' || !value || TOKEN_TEST_RE.test(value) ? fallback : value;
}

export function loadManifest(rootDir) {
  const manifestPath = path.join(rootDir, 'docs', '.vitepress', 'docs.manifest.json');
  return JSON.parse(readFileSync(manifestPath, 'utf8'));
}

export function loadProjectMeta(rootDir) {
  const metaPath = path.join(rootDir, 'docs', '.vitepress', 'project.meta.json');
  const raw = JSON.parse(readFileSync(metaPath, 'utf8'));
  return {
    name: resolveField(raw.name, 'Project Docs'),
    version: resolveField(raw.version, '0.1.0'),
    tagline: resolveField(raw.tagline, 'Engineering and delivery documentation for software systems.'),
    description: resolveField(
      raw.description,
      'Engineering and delivery documentation for software systems.',
    ),
    repoUrl: resolveField(raw.repoUrl, ''),
    owner: resolveField(raw.owner, 'Engineering Team'),
    orgName: resolveField(raw.orgName, 'Engineering'),
  };
}

export function interpolatePlaceholders(source, meta) {
  const tokens = {
    '{{PROJECT_NAME}}': meta.name,
    '{{PROJECT_SUMMARY}}': meta.tagline,
    '{{ORG_NAME}}': meta.orgName,
    '{{OWNER}}': meta.owner,
    '{{REPO_URL}}': meta.repoUrl || 'https://github.com/org/project',
    '{{VERSION}}': meta.version || '0.1.0',
  };
  let out = source;
  for (const [token, value] of Object.entries(tokens)) {
    out = out.replaceAll(token, value);
  }
  return out;
}

export function collectMarkdownFiles(docsDir, out = []) {
  for (const entry of readdirSync(docsDir, { withFileTypes: true })) {
    const full = path.join(docsDir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '.vitepress' || entry.name === 'public') {
        continue;
      }
      collectMarkdownFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.md') && !DYNAMIC_ROUTE_RE.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

export function parseFrontmatter(content) {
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

function stripFencedCodeBlocks(markdown) {
  const lines = markdown.split(/\r?\n/);
  const kept = [];
  let fence = null;

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (!fence) {
      const open = trimmed.match(/^(`{3,}|~{3,})/);
      if (open) {
        fence = { char: open[1][0], length: open[1].length };
        kept.push('');
        continue;
      }
      kept.push(line);
    } else {
      const closeRe = new RegExp(`^${fence.char}{${fence.length},}\\s*$`);
      if (closeRe.test(trimmed)) {
        fence = null;
      }
      kept.push('');
    }
  }
  return kept.join('\n');
}

export function stripCodeBlocks(markdown) {
  return stripFencedCodeBlocks(markdown)
    .split('\n')
    .map((line) => line.replace(/`[^`]*`/g, ''))
    .join('\n');
}

export function resolveDocRoute(rawTarget, sourceFile, docsDir, publicAssetsDir) {
  const clean = rawTarget.split('#')[0].split('?')[0].trim();
  if (!clean) {
    return { kind: 'anchor' };
  }

  const isRootAbsolute = clean.startsWith('/');
  if (isRootAbsolute) {
    const publicAsset = path.join(publicAssetsDir, clean.slice(1));
    if (existsSync(publicAsset) && statSync(publicAsset).isFile()) {
      return { kind: 'asset', resolved: publicAsset };
    }
  }

  const basePath = isRootAbsolute
    ? path.join(docsDir, clean.slice(1))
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

export function findUnresolvedPlaceholders(content) {
  const tokens = content.match(TOKEN_GLOBAL_RE) ?? [];
  // Strip fenced blocks only so inline-backticked template slots like `[Replace with ...]` are counted.
  const withoutFences = stripFencedCodeBlocks(content);
  const brackets = withoutFences.match(BRACKET_PLACEHOLDER_RE) ?? [];
  return { tokens, brackets };
}

export function chapterAnchorForLink(link) {
  const clean = link.split('#')[0].split('?')[0].trim().replace(/^\/+/, '');
  const withIndex = !clean || clean.endsWith('/') ? `${clean}index` : clean.replace(/\.md$/i, '');
  const slug = withIndex
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `ch-${slug || 'index'}`;
}

function unquoteYamlScalar(raw) {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed.replace(/\s+#.*$/, '').trim();
}

function parseOpenApiEndpoints(yamlText) {
  const lines = yamlText.split(/\r?\n/);
  const endpoints = [];
  let inPaths = false;
  let pathIndent = null;
  let methodIndent = null;
  let currentPath = null;
  let currentEndpoint = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const indent = line.length - line.trimStart().length;
    if (!inPaths) {
      if (indent === 0 && /^paths:\s*(?:#.*)?$/.test(trimmed)) {
        inPaths = true;
      }
      continue;
    }

    if (indent === 0) {
      break;
    }

    if (pathIndent === null) {
      pathIndent = indent;
    }

    if (indent === pathIndent) {
      const keyMatch = trimmed.match(/^(['"]?\/[^:'"]*['"]?):\s*(?:#.*)?$/);
      currentPath = keyMatch ? unquoteYamlScalar(keyMatch[1]) : null;
      currentEndpoint = null;
      methodIndent = null;
      continue;
    }

    if (!currentPath) {
      continue;
    }

    if (methodIndent === null || indent === methodIndent) {
      const methodMatch = trimmed.match(HTTP_METHOD_RE);
      if (methodMatch) {
        methodIndent = indent;
        currentEndpoint = {
          method: methodMatch[1].toUpperCase(),
          path: currentPath,
          summary: '',
        };
        endpoints.push(currentEndpoint);
      } else if (indent === methodIndent) {
        currentEndpoint = null;
      }
      continue;
    }

    if (currentEndpoint && indent > methodIndent) {
      const summaryMatch = trimmed.match(/^summary:\s*(.+)$/);
      if (summaryMatch && !currentEndpoint.summary) {
        currentEndpoint.summary = unquoteYamlScalar(summaryMatch[1]);
      }
    }
  }

  return endpoints;
}

function fenceForContent(content) {
  let maxRun = 2;
  for (const match of content.matchAll(/`+/g)) {
    if (match[0].length > maxRun) {
      maxRun = match[0].length;
    }
  }
  return '`'.repeat(maxRun + 1);
}

function escapeTableCell(value) {
  return String(value).replaceAll('|', '\\|');
}

function expandSnippetDirective(relTarget, docsDir, meta) {
  const snippetPath = path.join(docsDir, relTarget);
  if (!existsSync(snippetPath) || !statSync(snippetPath).isFile()) {
    throw new Error(`Missing snippet target "@/${relTarget}"`);
  }

  const raw = readFileSync(snippetPath, 'utf8');
  const content = interpolatePlaceholders(raw, meta).replace(/\r?\n$/, '');
  const fence = fenceForContent(content);
  const baseName = path.basename(snippetPath).toLowerCase();

  if (baseName === 'openapi.yaml' || baseName === 'openapi.yml') {
    const publicHref = relTarget.startsWith('public/')
      ? `/${relTarget.slice('public/'.length)}`
      : `/${relTarget}`;
    const endpoints = parseOpenApiEndpoints(content);
    const blocks = [];

    if (endpoints.length > 0) {
      const rows = endpoints.map(
        ({ method, path: routePath, summary }) =>
          `| \`${method}\` | \`${escapeTableCell(routePath)}\` | ${escapeTableCell(summary || '-')} |`,
      );
      blocks.push(['| Method | Path | Summary |', '| --- | --- | --- |', ...rows].join('\n'));
    }

    blocks.push(
      [
        '<details id="openapi-spec">',
        `<summary>Full OpenAPI specification (${publicHref})</summary>`,
        '',
        `${fence}yaml`,
        content,
        fence,
        '',
        '</details>',
      ].join('\n'),
    );

    return blocks.join('\n\n');
  }

  const lang = EXT_TO_LANG[path.extname(snippetPath).toLowerCase()] ?? '';
  return `${fence}${lang}\n${content}\n${fence}`;
}

function rewriteLinksOutsideInlineCode(line, context) {
  const segments = line.split(INLINE_CODE_SPLIT_RE);
  return segments
    .map((segment, index) => {
      if (index % 2 === 1) {
        return segment;
      }
      return segment.replace(MARKDOWN_LINK_RE, (full, prefix, href, suffix) => {
        if (prefix.startsWith('!')) {
          return full;
        }
        if (
          href.startsWith('http://') ||
          href.startsWith('https://') ||
          href.startsWith('mailto:') ||
          href.startsWith('tel:') ||
          href.startsWith('#')
        ) {
          return full;
        }
        if (context.mode === 'html') {
          const cleanHref = href.split('#')[0].split('?')[0].trim();
          if (cleanHref === '/review' || cleanHref === '/review/' || cleanHref === '/') {
            return `${prefix}#top${suffix}`;
          }
          if (cleanHref === '/openapi.yaml' || cleanHref === '/openapi.yml') {
            return `${prefix}#openapi-spec${suffix}`;
          }
        }
        const resolved = resolveDocRoute(
          href,
          context.sourceFile,
          context.docsDir,
          context.publicAssetsDir,
        );
        if (resolved.kind === 'doc') {
          const anchor = context.fileToAnchor.get(path.resolve(resolved.resolved));
          if (anchor) {
            return `${prefix}#${anchor}${suffix}`;
          }
        } else if (context.mode === 'html' && resolved.kind === 'asset') {
          const assetName = path.basename(resolved.resolved).toLowerCase();
          if (assetName === 'openapi.yaml' || assetName === 'openapi.yml') {
            return `${prefix}#openapi-spec${suffix}`;
          }
        }
        return full;
      });
    })
    .join('');
}

function transformChapterMarkdown(body, context) {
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

      const snippetMatch = trimmed.match(SNIPPET_LINE_RE);
      if (snippetMatch) {
        output.push(expandSnippetDirective(snippetMatch[1], context.docsDir, context.meta));
        continue;
      }

      const headingMatch = line.match(ATX_HEADING_RE);
      const shifted = headingMatch
        ? `${'#'.repeat(Math.min(headingMatch[1].length + 1, 6))}${headingMatch[2]}`
        : line;
      output.push(rewriteLinksOutsideInlineCode(shifted, context));
    } else {
      const closeRe = new RegExp(`^${fence.char}{${fence.length},}\\s*$`);
      if (closeRe.test(trimmed)) {
        fence = null;
      }
      output.push(line);
    }
  }

  return output.join('\n').trim();
}

function countWords(markdown) {
  const prose = stripFencedCodeBlocks(markdown);
  const matches = prose.match(/\S+/g);
  return matches ? matches.length : 0;
}

function formatStatusBreakdown(statusCounts) {
  const orderedKeys = [
    ...CANONICAL_STATUS_ORDER.filter((key) => statusCounts[key] > 0),
    ...Object.keys(statusCounts)
      .filter((key) => !CANONICAL_STATUS_ORDER.includes(key) && statusCounts[key] > 0)
      .sort(),
  ];
  return orderedKeys.map((status) => `${status}: ${statusCounts[status]}`).join(', ');
}

export function compileDocumentation({ rootDir, audience, mode = 'markdown' }) {
  const resolvedAudience = resolveBuildAudience(audience);
  const docsDir = path.join(rootDir, 'docs');
  const publicAssetsDir = path.join(docsDir, 'public');
  const manifest = loadManifest(rootDir);
  const meta = loadProjectMeta(rootDir);

  const selectedItems = [];
  const fileToAnchor = new Map();

  for (const section of manifest.sections) {
    if (resolvedAudience === 'public' && section.audience !== 'public') {
      continue;
    }
    for (const item of section.items) {
      if (item.includeInBundle === false) {
        continue;
      }
      const route = resolveDocRoute(item.link, path.join(docsDir, 'index.md'), docsDir, publicAssetsDir);
      if (route.kind !== 'doc') {
        throw new Error(`Manifest chapter "${item.link}" does not resolve to a markdown file`);
      }
      const resolvedFile = path.resolve(route.resolved);
      const anchor = chapterAnchorForLink(item.link);
      fileToAnchor.set(resolvedFile, anchor);
      selectedItems.push({
        sectionId: section.id,
        sectionText: section.text,
        audience: section.audience,
        text: item.text,
        link: item.link,
        anchor,
        filePath: resolvedFile,
      });
    }
  }

  const chapters = [];
  const renderedChapters = [];
  const statusCounts = {};
  let totalWords = 0;
  let totalPlaceholders = 0;

  for (const entry of selectedItems) {
    const raw = readFileSync(entry.filePath, 'utf8');
    const parsed = parseFrontmatter(raw);
    const fields = parsed?.fields ?? {};
    const body = parsed ? parsed.body : raw;
    const interpolated = interpolatePlaceholders(body, meta);

    const words = countWords(interpolated);
    const found = findUnresolvedPlaceholders(raw);
    const placeholderCount = found.tokens.length + found.brackets.length;
    const status = fields.status || 'unknown';
    const updated = fields.updated || '-';

    statusCounts[status] = (statusCounts[status] ?? 0) + 1;
    totalWords += words;
    totalPlaceholders += placeholderCount;

    const transformed = transformChapterMarkdown(interpolated, {
      sourceFile: entry.filePath,
      docsDir,
      publicAssetsDir,
      fileToAnchor,
      meta,
      mode,
    });

    chapters.push({
      sectionId: entry.sectionId,
      sectionText: entry.sectionText,
      audience: entry.audience,
      text: entry.text,
      link: entry.link,
      anchor: entry.anchor,
      filePath: entry.filePath,
      status,
      updated,
      words,
      placeholders: placeholderCount,
      unresolvedTokens: found.tokens,
      unresolvedBrackets: found.brackets,
    });

    if (mode === 'vitepress' || mode === 'html') {
      renderedChapters.push(
        `<div class="review-chapter-break" id="${entry.anchor}"></div>\n\n${transformed}`,
      );
    } else {
      renderedChapters.push(`---\n\n<a id="${entry.anchor}"></a>\n\n${transformed}`);
    }
  }

  const title =
    resolvedAudience === 'public'
      ? `${meta.name} External Delivery Review`
      : `${meta.name} Full Review Document`;
  const audienceLabel =
    resolvedAudience === 'public' ? 'public (external delivery)' : 'all (internal + public)';

  const coverLines = [
    `# ${title}`,
    '',
    '| Field | Value |',
    '| --- | --- |',
    `| Project | ${escapeTableCell(meta.name)} |`,
    `| Version | ${escapeTableCell(meta.version)} |`,
    `| Audience | ${audienceLabel} |`,
    `| Owner | ${escapeTableCell(meta.owner)} |`,
    `| Organization | ${escapeTableCell(meta.orgName)} |`,
    `| Chapters | ${chapters.length} |`,
    `| Total words | ${totalWords} |`,
    `| Unresolved placeholders | ${totalPlaceholders} |`,
    '',
    `**Status breakdown:** ${formatStatusBreakdown(statusCounts) || 'none'}`,
    '',
    '## Table of contents',
    '',
    '| Section | Chapter | Status | Words | Placeholders | Updated |',
    '| --- | --- | --- | --- | --- | --- |',
    ...chapters.map(
      (ch) =>
        `| ${escapeTableCell(ch.sectionText)} | [${escapeTableCell(ch.text)}](#${ch.anchor}) | ${escapeTableCell(ch.status)} | ${ch.words} | ${ch.placeholders} | ${escapeTableCell(ch.updated)} |`,
    ),
  ];

  const markdown = `${coverLines.join('\n')}\n\n${renderedChapters.join('\n\n')}\n`;

  return {
    audience: resolvedAudience,
    meta,
    markdown,
    chapters,
    totals: {
      chapters: chapters.length,
      words: totalWords,
      placeholders: totalPlaceholders,
      statusCounts,
    },
  };
}
