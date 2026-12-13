import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createMarkdownRenderer } from 'vitepress';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function groupChaptersBySection(chapters) {
  const sections = [];
  const byId = new Map();
  for (const chapter of chapters) {
    let section = byId.get(chapter.sectionId);
    if (!section) {
      section = {
        id: chapter.sectionId,
        text: chapter.sectionText,
        chapters: [],
      };
      byId.set(chapter.sectionId, section);
      sections.push(section);
    }
    section.chapters.push(chapter);
  }
  return sections;
}

function renderSidebarNav(chapters) {
  const sections = groupChaptersBySection(chapters);
  return sections
    .map((section) => {
      const items = section.chapters
        .map((ch) => {
          const searchHaystack = `${section.text} ${ch.text} ${ch.status}`.toLowerCase();
          return [
            `<li class="nav-item" data-search="${escapeHtml(searchHaystack)}">`,
            `  <a class="nav-link" href="#${escapeHtml(ch.anchor)}" data-chapter="${escapeHtml(ch.anchor)}">`,
            `    <span class="nav-link-text">${escapeHtml(ch.text)}</span>`,
            `    <span class="status-pill status-${escapeHtml(ch.status)}">${escapeHtml(ch.status)}</span>`,
            '  </a>',
            '</li>',
          ].join('\n');
        })
        .join('\n');

      return [
        '<div class="nav-section">',
        `  <div class="nav-section-title">${escapeHtml(section.text)}</div>`,
        '  <ul class="nav-list">',
        items,
        '  </ul>',
        '</div>',
      ].join('\n');
    })
    .join('\n');
}

const STYLESHEET = `
:root {
  --bg: #ffffff;
  --bg-soft: #f8fafc;
  --bg-muted: #f1f5f9;
  --topbar-bg: rgba(255, 255, 255, 0.9);
  --text-1: #0f172a;
  --text-2: #475569;
  --text-3: #64748b;
  --border: #e2e8f0;
  --border-strong: #cbd5e1;
  --brand: #2563eb;
  --brand-hover: #1d4ed8;
  --brand-soft: rgba(37, 99, 235, 0.1);
  --code-bg: #f8fafc;
  --code-inline-bg: #f1f5f9;
  --code-inline-text: #0f172a;
  --table-head-bg: #f8fafc;
  --table-row-hover: #f8fafc;
  --blockquote-bg: #f8fafc;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --sidebar-width: 280px;
  --topbar-height: 56px;
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
}

:root[data-theme="dark"] {
  --bg: #0f172a;
  --bg-soft: #111827;
  --bg-muted: #1e293b;
  --topbar-bg: rgba(15, 23, 42, 0.9);
  --text-1: #f1f5f9;
  --text-2: #94a3b8;
  --text-3: #64748b;
  --border: #1e293b;
  --border-strong: #334155;
  --brand: #60a5fa;
  --brand-hover: #3b82f6;
  --brand-soft: rgba(96, 165, 250, 0.14);
  --code-bg: #111827;
  --code-inline-bg: #1e293b;
  --code-inline-text: #e2e8f0;
  --table-head-bg: #162032;
  --table-row-hover: #162032;
  --blockquote-bg: #131d31;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35);
}

*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  color-scheme: light;
}

html[data-theme="dark"] {
  color-scheme: dark;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text-1);
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

.layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  background: var(--bg-soft);
  border-right: 1px solid var(--border);
  z-index: 40;
  transition: transform 0.2s ease;
}

.sidebar-header {
  padding: 1rem 1rem 0.75rem;
  border-bottom: 1px solid var(--border);
}

.sidebar-brand {
  display: block;
  color: var(--text-1);
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.3;
  text-decoration: none;
  margin-bottom: 0.5rem;
}

.sidebar-brand:hover {
  color: var(--brand);
}

.sidebar-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-bottom: 0.5rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.125rem 0.5rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.4;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text-2);
}

.badge-audience-all {
  background: var(--brand-soft);
  border-color: transparent;
  color: var(--brand);
}

.badge-audience-public {
  background: rgba(16, 185, 129, 0.12);
  border-color: transparent;
  color: #059669;
}

:root[data-theme="dark"] .badge-audience-public {
  background: rgba(52, 211, 153, 0.14);
  color: #34d399;
}

.sidebar-stats {
  font-size: 0.78rem;
  color: var(--text-3);
  margin-bottom: 0.75rem;
}

.sidebar-search {
  width: 100%;
  padding: 0.45rem 0.65rem;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text-1);
  font-family: inherit;
  font-size: 0.84rem;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.sidebar-search:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px var(--brand-soft);
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem 0.65rem 1.25rem;
}

.nav-section {
  margin-bottom: 1rem;
}

.nav-section-title {
  padding: 0.25rem 0.5rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-3);
}

.nav-list {
  list-style: none;
  margin: 0.2rem 0 0;
  padding: 0;
}

.nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.38rem 0.55rem;
  border-radius: 6px;
  color: var(--text-2);
  font-size: 0.84rem;
  line-height: 1.35;
  text-decoration: none;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.nav-link:hover {
  background: var(--bg-muted);
  color: var(--text-1);
}

.nav-link.is-active {
  background: var(--brand-soft);
  color: var(--brand);
  font-weight: 600;
}

.nav-link-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-pill {
  flex-shrink: 0;
  padding: 0.05rem 0.4rem;
  border-radius: 999px;
  font-size: 0.66rem;
  font-weight: 600;
  text-transform: lowercase;
  background: var(--bg-muted);
  color: var(--text-3);
}

.status-published {
  background: rgba(16, 185, 129, 0.14);
  color: #047857;
}

.status-review {
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
}

.status-draft {
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
}

:root[data-theme="dark"] .status-published {
  background: rgba(52, 211, 153, 0.16);
  color: #34d399;
}

:root[data-theme="dark"] .status-review {
  background: rgba(96, 165, 250, 0.16);
  color: #93c5fd;
}

:root[data-theme="dark"] .status-draft {
  background: rgba(251, 191, 36, 0.16);
  color: #fbbf24;
}

.nav-empty {
  margin: 0.75rem 0.5rem;
  font-size: 0.84rem;
  color: var(--text-3);
}

.sidebar-footer {
  padding: 0.65rem 1rem;
  border-top: 1px solid var(--border);
  font-size: 0.76rem;
  color: var(--text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-backdrop {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 35;
}

.main {
  flex: 1;
  min-width: 0;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
}

.topbar {
  position: sticky;
  top: 0;
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0 1.5rem;
  background: var(--topbar-bg);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
  z-index: 30;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.topbar-title {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  font-size: 0.9rem;
  color: var(--text-2);
}

.topbar-project {
  font-weight: 600;
  color: var(--text-1);
  white-space: nowrap;
}

.topbar-sep {
  color: var(--text-3);
}

.topbar-section {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.42rem 0.8rem;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg);
  color: var(--text-1);
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.25;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.btn:hover {
  background: var(--bg-muted);
}

.btn-primary {
  border-color: var(--brand);
  background: var(--brand);
  color: #ffffff;
}

.btn-primary:hover {
  border-color: var(--brand-hover);
  background: var(--brand-hover);
}

:root[data-theme="dark"] .btn-primary {
  color: #0f172a;
}

.btn-icon {
  display: none;
  padding: 0.42rem;
}

.doc-content {
  width: 100%;
  max-width: 880px;
  margin: 0 auto;
  padding: 2rem 2rem 5rem;
}

.doc-content h1,
.doc-content h2,
.doc-content h3,
.doc-content h4,
.doc-content h5,
.doc-content h6 {
  position: relative;
  margin-top: 2rem;
  margin-bottom: 0.75rem;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.015em;
  color: var(--text-1);
  scroll-margin-top: calc(var(--topbar-height) + 20px);
}

.doc-content h1 {
  margin-top: 0;
  font-size: 2rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--border);
}

.doc-content h2 {
  font-size: 1.45rem;
  padding-bottom: 0.35rem;
  border-bottom: 1px solid var(--border);
}

.doc-content h3 {
  font-size: 1.18rem;
}

.doc-content h4 {
  font-size: 1rem;
}

.header-anchor {
  position: absolute;
  left: -1.15em;
  top: 0;
  padding-right: 0.25em;
  color: var(--brand);
  font-weight: 500;
  text-decoration: none;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.header-anchor::before {
  content: "#";
}

.doc-content :is(h1, h2, h3, h4, h5, h6):hover .header-anchor,
.header-anchor:focus {
  opacity: 0.85;
}

.doc-content p {
  margin: 0 0 1rem;
}

.doc-content a {
  color: var(--brand);
  text-decoration: none;
  font-weight: 500;
}

.doc-content a:hover {
  text-decoration: underline;
}

.doc-content ul,
.doc-content ol {
  margin: 0 0 1rem;
  padding-left: 1.45rem;
}

.doc-content li + li {
  margin-top: 0.3rem;
}

.doc-content hr {
  border: 0;
  border-top: 1px solid var(--border);
  margin: 2rem 0;
}

.doc-content blockquote {
  margin: 1rem 0;
  padding: 0.65rem 1rem;
  border-left: 3px solid var(--brand);
  border-radius: 0 6px 6px 0;
  background: var(--blockquote-bg);
  color: var(--text-2);
}

.doc-content blockquote > :last-child {
  margin-bottom: 0;
}

.doc-content :not(pre) > code {
  padding: 0.14rem 0.38rem;
  border-radius: 4px;
  background: var(--code-inline-bg);
  color: var(--code-inline-text);
  font-family: var(--font-mono);
  font-size: 0.86em;
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
  margin: 1.25rem 0;
  border: 1px solid var(--border);
  border-radius: 8px;
}

.doc-content table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
  line-height: 1.5;
}

.doc-content th,
.doc-content td {
  padding: 0.58rem 0.8rem;
  border-bottom: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}

.doc-content tr:last-child td {
  border-bottom: 0;
}

.doc-content th {
  background: var(--table-head-bg);
  font-weight: 600;
  color: var(--text-1);
}

.doc-content tbody tr:hover {
  background: var(--table-row-hover);
}

.doc-content div[class*="language-"] {
  position: relative;
  margin: 1.25rem 0;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--code-bg);
  overflow: hidden;
}

.doc-content div[class*="language-"] > .lang {
  position: absolute;
  top: 0.45rem;
  right: 0.75rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-3);
  pointer-events: none;
  transition: opacity 0.15s ease;
}

.doc-content div[class*="language-"] > button.copy {
  position: absolute;
  top: 0.4rem;
  right: 0.5rem;
  padding: 0.2rem 0.55rem;
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  background: var(--bg);
  color: var(--text-2);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  opacity: 0;
  z-index: 2;
  transition: opacity 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.doc-content div[class*="language-"] > button.copy::after {
  content: "Copy";
}

.doc-content div[class*="language-"] > button.copy.copied {
  opacity: 1;
  color: #059669;
  border-color: #10b981;
}

.doc-content div[class*="language-"] > button.copy.copied::after {
  content: "Copied";
}

.doc-content div[class*="language-"]:hover > button.copy,
.doc-content div[class*="language-"] > button.copy:focus {
  opacity: 1;
}

.doc-content div[class*="language-"]:hover > .lang {
  opacity: 0;
}

.doc-content pre {
  margin: 0;
  padding: 1rem 1.15rem;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 0.84rem;
  line-height: 1.55;
  background: transparent !important;
}

.doc-content pre code {
  font-family: inherit;
  background: transparent;
  padding: 0;
}

.doc-content pre.shiki span {
  color: var(--shiki-light);
}

:root[data-theme="dark"] .doc-content pre.shiki span {
  color: var(--shiki-dark);
}

.custom-block {
  margin: 1.25rem 0;
  padding: 0.85rem 1rem;
  border: 1px solid var(--border);
  border-left-width: 4px;
  border-radius: 8px;
  background: var(--bg-soft);
}

.custom-block-title {
  margin: 0 0 0.35rem;
  font-size: 0.86rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.custom-block > :last-child {
  margin-bottom: 0;
}

.custom-block.tip {
  border-left-color: #10b981;
}

.custom-block.info {
  border-left-color: var(--brand);
}

.custom-block.warning {
  border-left-color: #f59e0b;
}

.custom-block.danger {
  border-left-color: #ef4444;
}

.doc-content details {
  margin: 1.25rem 0;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-soft);
  scroll-margin-top: calc(var(--topbar-height) + 20px);
}

.doc-content details > summary {
  padding: 0.72rem 1rem;
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-1);
  cursor: pointer;
  list-style: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.doc-content details > summary::-webkit-details-marker {
  display: none;
}

.doc-content details > summary::before {
  content: "▸";
  display: inline-block;
  color: var(--text-3);
  transition: transform 0.15s ease;
}

.doc-content details[open] > summary::before {
  transform: rotate(90deg);
}

.doc-content details[open] > summary {
  border-bottom: 1px solid var(--border);
}

.doc-content details > :not(summary) {
  margin: 0.85rem 1rem;
}

.mermaid-diagram {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-soft);
  overflow-x: auto;
  text-align: center;
}

.mermaid-diagram pre.mermaid {
  margin: 0;
  padding: 0;
  white-space: pre;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--text-2);
}

.mermaid-diagram svg {
  max-width: 100%;
  height: auto;
}

.review-chapter-break {
  margin: 3rem 0 1.5rem;
  border-top: 2px solid var(--border);
  padding-top: 0.25rem;
  scroll-margin-top: calc(var(--topbar-height) + 12px);
}

@media (max-width: 1023px) {
  .sidebar {
    transform: translateX(-100%);
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.2);
  }

  body.sidebar-open .sidebar {
    transform: translateX(0);
  }

  body.sidebar-open .sidebar-backdrop {
    display: block;
  }

  .main {
    margin-left: 0;
  }

  .btn-icon {
    display: inline-flex;
  }

  .topbar {
    padding: 0 1rem;
  }

  .doc-content {
    padding: 1.5rem 1.15rem 4rem;
  }
}

@media print {
  :root,
  :root[data-theme="dark"] {
    --bg: #ffffff;
    --bg-soft: #f8fafc;
    --bg-muted: #f1f5f9;
    --text-1: #111827;
    --text-2: #374151;
    --text-3: #4b5563;
    --border: #d1d5db;
    --border-strong: #9ca3af;
    --brand: #1d4ed8;
    --code-bg: #f8fafc;
    --code-inline-bg: #f3f4f6;
    --code-inline-text: #111827;
    --table-head-bg: #f3f4f6;
    --table-row-hover: transparent;
    --blockquote-bg: #f9fafb;
  }

  html,
  body {
    background: #ffffff !important;
    color: #111827 !important;
    font-size: 11pt;
  }

  .sidebar,
  .sidebar-backdrop,
  .topbar,
  .header-anchor,
  .doc-content div[class*="language-"] > button.copy,
  .doc-content div[class*="language-"] > .lang {
    display: none !important;
  }

  .main {
    margin-left: 0 !important;
    width: 100% !important;
  }

  .doc-content {
    max-width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  .review-chapter-break {
    break-before: page;
    page-break-before: always;
    border: 0;
    margin: 0;
    padding: 0;
  }

  details:not([open]) > :not(summary) {
    display: none !important;
  }

  .table-wrap {
    overflow: visible !important;
    border-radius: 0;
  }

  .doc-content table {
    font-size: 9pt;
  }

  .doc-content div[class*="language-"],
  .doc-content pre {
    overflow: visible !important;
    white-space: pre-wrap !important;
    word-break: break-word !important;
  }

  .doc-content pre.shiki span,
  :root[data-theme="dark"] .doc-content pre.shiki span {
    color: var(--shiki-light) !important;
  }

  .mermaid-diagram {
    overflow: visible !important;
    background: #ffffff !important;
  }

  .mermaid-diagram svg {
    max-width: 100% !important;
    height: auto !important;
  }

  pre,
  blockquote,
  table,
  .mermaid-diagram {
    break-inside: avoid;
    page-break-inside: avoid;
  }
}
`;

const CLIENT_SCRIPT = `
(function () {
  var root = document.documentElement;
  var STORAGE_KEY = 'tech-docs-review-theme';
  var themeToggle = document.getElementById('theme-toggle');
  var themeLabel = document.getElementById('theme-toggle-label');
  var printBtn = document.getElementById('print-btn');
  var filterInput = document.getElementById('chapter-filter');
  var navEmpty = document.getElementById('nav-empty');
  var sidebarToggle = document.getElementById('sidebar-toggle');
  var sidebarBackdrop = document.getElementById('sidebar-backdrop');
  var topbarSection = document.getElementById('topbar-section');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var navItems = Array.prototype.slice.call(document.querySelectorAll('.nav-item'));
  var navSections = Array.prototype.slice.call(document.querySelectorAll('.nav-section'));
  var chapterBreaks = Array.prototype.slice.call(document.querySelectorAll('.review-chapter-break[id]'));
  var mermaidNodes = Array.prototype.slice.call(document.querySelectorAll('.mermaid'));

  mermaidNodes.forEach(function (node) {
    if (!node.hasAttribute('data-mermaid-source')) {
      node.setAttribute('data-mermaid-source', node.textContent || '');
    }
  });

  function readSavedTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch (_) {}
    return 'light';
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (_) {}
  }

  function renderMermaid(theme) {
    if (typeof window.mermaid === 'undefined' || mermaidNodes.length === 0) {
      return;
    }
    mermaidNodes.forEach(function (node) {
      var src = node.getAttribute('data-mermaid-source') || '';
      node.removeAttribute('data-processed');
      node.textContent = src;
    });
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: theme === 'dark' ? 'dark' : 'default',
    });
    try {
      var result = window.mermaid.run({ querySelector: '.mermaid' });
      if (result && typeof result.catch === 'function') {
        result.catch(function () {});
      }
    } catch (_) {}
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    }
    if (persist) {
      saveTheme(theme);
    }
    renderMermaid(theme);
  }

  applyTheme(readSavedTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  function setSidebarOpen(open) {
    document.body.classList.toggle('sidebar-open', open);
    if (sidebarToggle) {
      sidebarToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }

  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', function () {
      setSidebarOpen(!document.body.classList.contains('sidebar-open'));
    });
  }

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', function () {
      setSidebarOpen(false);
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
      setSidebarOpen(false);
    }
  });

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setSidebarOpen(false);
    });
  });

  if (filterInput) {
    filterInput.addEventListener('input', function () {
      var query = filterInput.value.trim().toLowerCase();
      var visibleCount = 0;

      navItems.forEach(function (item) {
        var haystack = item.getAttribute('data-search') || '';
        var match = !query || haystack.indexOf(query) !== -1;
        item.hidden = !match;
        if (match) {
          visibleCount += 1;
        }
      });

      navSections.forEach(function (section) {
        var anyVisible = !!section.querySelector('.nav-item:not([hidden])');
        section.hidden = !anyVisible;
      });

      if (navEmpty) {
        navEmpty.hidden = visibleCount > 0;
      }
    });
  }

  var activeId = null;
  function setActiveChapter(id) {
    if (!id || id === activeId) {
      return;
    }
    activeId = id;
    navLinks.forEach(function (link) {
      var isMatch = link.getAttribute('data-chapter') === id;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        var label = link.querySelector('.nav-link-text');
        if (topbarSection && label) {
          topbarSection.textContent = label.textContent || '';
        }
      }
    });
  }

  if (chapterBreaks.length > 0 && typeof window.IntersectionObserver !== 'undefined') {
    var visibleChapters = new Set();
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            visibleChapters.add(entry.target.id);
          } else {
            visibleChapters.delete(entry.target.id);
          }
        });
        for (var i = 0; i < chapterBreaks.length; i += 1) {
          var id = chapterBreaks[i].id;
          if (visibleChapters.has(id)) {
            setActiveChapter(id);
            return;
          }
        }
        var scrollY = window.scrollY + 120;
        var current = chapterBreaks[0].id;
        for (var j = 0; j < chapterBreaks.length; j += 1) {
          if (chapterBreaks[j].offsetTop <= scrollY) {
            current = chapterBreaks[j].id;
          } else {
            break;
          }
        }
        setActiveChapter(current);
      },
      { rootMargin: '-64px 0px -70% 0px', threshold: 0 }
    );
    chapterBreaks.forEach(function (el) {
      observer.observe(el);
    });
    setActiveChapter(chapterBreaks[0].id);
  }

  function openOpenApiSpec() {
    var details = document.getElementById('openapi-spec');
    if (details && details.tagName === 'DETAILS') {
      details.open = true;
    }
    return details;
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') {
      return;
    }

    var openApiLink = target.closest('a[href="#openapi-spec"]');
    if (openApiLink) {
      var details = openOpenApiSpec();
      if (details) {
        event.preventDefault();
        if (window.history && typeof window.history.pushState === 'function') {
          window.history.pushState(null, '', '#openapi-spec');
        }
        details.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    var copyBtn = target.closest('div[class*="language-"] > button.copy');
    if (copyBtn) {
      var wrapper = copyBtn.parentElement;
      var codeEl = wrapper && wrapper.querySelector('pre code');
      var text = codeEl ? codeEl.textContent || '' : '';
      var markCopied = function () {
        copyBtn.classList.add('copied');
        window.setTimeout(function () {
          copyBtn.classList.remove('copied');
        }, 1600);
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(markCopied).catch(function () {});
      } else {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          markCopied();
        } catch (_) {}
      }
    }
  });

  window.addEventListener('hashchange', function () {
    if (window.location.hash === '#openapi-spec') {
      openOpenApiSpec();
    }
  });

  if (window.location.hash === '#openapi-spec') {
    openOpenApiSpec();
  }
})();
`;

export async function renderStandaloneHtml({ rootDir, compiled }) {
  const docsDir = path.join(rootDir, 'docs');
  const md = await createMarkdownRenderer(docsDir, {
    theme: { light: 'github-light', dark: 'github-dark' },
    config(mdInstance) {
      const defaultFence = mdInstance.renderer.rules.fence;
      mdInstance.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx];
        if (token.info.trim().toLowerCase() === 'mermaid') {
          return `<div class="mermaid-diagram"><pre class="mermaid">${escapeHtml(token.content)}</pre></div>`;
        }
        return defaultFence
          ? defaultFence(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options);
      };

      const defaultTableOpen = mdInstance.renderer.rules.table_open;
      const defaultTableClose = mdInstance.renderer.rules.table_close;
      mdInstance.renderer.rules.table_open = (tokens, idx, options, env, self) => {
        const opened = defaultTableOpen
          ? defaultTableOpen(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options);
        return `<div class="table-wrap">${opened}`;
      };
      mdInstance.renderer.rules.table_close = (tokens, idx, options, env, self) => {
        const closed = defaultTableClose
          ? defaultTableClose(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options);
        return `${closed}</div>`;
      };
    },
  });

  const bodyHtml = md.render(compiled.markdown, {
    path: path.join(docsDir, 'review.md'),
    relativePath: 'review.md',
    cleanUrls: true,
  });

  const hasMermaid = bodyHtml.includes('class="mermaid"');
  let mermaidScriptTag = '';
  if (hasMermaid) {
    const mermaidBundlePath = path.join(
      rootDir,
      'node_modules',
      'mermaid',
      'dist',
      'mermaid.min.js',
    );
    const mermaidSource = readFileSync(mermaidBundlePath, 'utf8').replace(
      /<\/script/gi,
      '<\\/script',
    );
    mermaidScriptTag = `<script>${mermaidSource}</script>`;
  }

  const { meta, audience, chapters, totals } = compiled;
  const isPublic = audience === 'public';
  const audienceBadgeText = isPublic ? 'External delivery' : 'Full review';
  const audienceBadgeClass = isPublic ? 'badge-audience-public' : 'badge-audience-all';
  const docTitle = isPublic
    ? `${meta.name} External Delivery Review`
    : `${meta.name} Full Review Document`;
  const sidebarNavHtml = renderSidebarNav(chapters);
  const safeClientScript = CLIENT_SCRIPT.replace(/<\/script/gi, '<\\/script');

  return [
    '<!DOCTYPE html>',
    '<html lang="en" data-theme="light">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${escapeHtml(docTitle)}</title>`,
    `  <style>${STYLESHEET}</style>`,
    '</head>',
    '<body>',
    '  <div class="layout">',
    '    <aside class="sidebar" aria-label="Document navigation">',
    '      <div class="sidebar-header">',
    `        <a class="sidebar-brand" href="#top">${escapeHtml(meta.name)}</a>`,
    '        <div class="sidebar-badges">',
    `          <span class="badge">v${escapeHtml(meta.version)}</span>`,
    `          <span class="badge ${audienceBadgeClass}">${escapeHtml(audienceBadgeText)}</span>`,
    '        </div>',
    `        <div class="sidebar-stats">${totals.chapters} chapters &middot; ${totals.words.toLocaleString('en-US')} words</div>`,
    '        <input type="search" id="chapter-filter" class="sidebar-search" placeholder="Filter chapters..." aria-label="Filter chapters" autocomplete="off">',
    '      </div>',
    '      <nav class="sidebar-nav">',
    sidebarNavHtml,
    '        <p class="nav-empty" id="nav-empty" hidden>No matching chapters.</p>',
    '      </nav>',
    `      <div class="sidebar-footer">${escapeHtml(meta.orgName)} &middot; ${escapeHtml(meta.owner)}</div>`,
    '    </aside>',
    '    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>',
    '    <div class="main">',
    '      <header class="topbar">',
    '        <div class="topbar-left">',
    '          <button type="button" class="btn btn-icon" id="sidebar-toggle" aria-label="Toggle chapter navigation" aria-expanded="false">',
    '            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>',
    '          </button>',
    '          <div class="topbar-title">',
    `            <span class="topbar-project">${escapeHtml(meta.name)}</span>`,
    '            <span class="topbar-sep">/</span>',
    `            <span class="topbar-section" id="topbar-section">${escapeHtml(audienceBadgeText)}</span>`,
    '          </div>',
    '        </div>',
    '        <div class="topbar-actions">',
    '          <button type="button" class="btn" id="theme-toggle" aria-pressed="false">',
    '            <span id="theme-toggle-label">Dark mode</span>',
    '          </button>',
    '          <button type="button" class="btn btn-primary" id="print-btn">Print / Export PDF</button>',
    '        </div>',
    '      </header>',
    '      <main class="doc-content" id="top">',
    bodyHtml,
    '      </main>',
    '    </div>',
    '  </div>',
    mermaidScriptTag,
    `  <script>${safeClientScript}</script>`,
    '</body>',
    '</html>',
    '',
  ].join('\n');
}
