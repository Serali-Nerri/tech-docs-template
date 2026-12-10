export type BuildAudience = 'all' | 'public';
export type DocAudience = 'public' | 'internal';
export type DocType =
  | 'overview'
  | 'tutorial'
  | 'how-to'
  | 'reference'
  | 'explanation'
  | 'adr'
  | 'rfc'
  | 'runbook';
export type DocStatus = 'template' | 'draft' | 'review' | 'published';

export interface NavItem {
  text: string;
  link: string;
  audience: DocAudience;
  activeMatch?: string;
}

export interface SidebarItem {
  text: string;
  link: string;
}

export interface SidebarSection {
  text: string;
  audience: DocAudience;
  collapsed?: boolean;
  items: SidebarItem[];
}

export const NAV_REGISTRY: readonly NavItem[] = [
  { text: 'Overview', link: '/00-overview/', audience: 'public', activeMatch: '^/00-overview/' },
  { text: 'Quickstart', link: '/01-getting-started/quickstart', audience: 'public', activeMatch: '^/01-getting-started/' },
  { text: 'Architecture', link: '/03-architecture/system-overview', audience: 'public', activeMatch: '^/03-architecture/' },
  { text: 'Reference', link: '/04-reference/api-contract', audience: 'public', activeMatch: '^/04-reference/' },
  { text: 'Delivery', link: '/05-delivery/deployment-guide', audience: 'public', activeMatch: '^/05-delivery/' },
  { text: 'Internal', link: '/internal/', audience: 'internal', activeMatch: '^/internal/' },
];

export const SIDEBAR_REGISTRY: readonly SidebarSection[] = [
  {
    text: 'Overview',
    audience: 'public',
    collapsed: false,
    items: [
      { text: 'Project overview', link: '/00-overview/' },
      { text: 'Roadmap and status', link: '/00-overview/roadmap-and-status' },
    ],
  },
  {
    text: 'Getting started',
    audience: 'public',
    collapsed: false,
    items: [
      { text: 'Quickstart', link: '/01-getting-started/quickstart' },
    ],
  },
  {
    text: 'Requirements',
    audience: 'public',
    collapsed: false,
    items: [
      { text: 'Product scope', link: '/02-requirements/product-scope' },
      { text: 'Non-functional targets', link: '/02-requirements/non-functional' },
    ],
  },
  {
    text: 'Architecture',
    audience: 'public',
    collapsed: false,
    items: [
      { text: 'System overview', link: '/03-architecture/system-overview' },
      { text: 'Security and compliance', link: '/03-architecture/security-and-compliance' },
      { text: 'UI design system', link: '/03-architecture/ui-design' },
    ],
  },
  {
    text: 'Reference',
    audience: 'public',
    collapsed: false,
    items: [
      { text: 'Data model', link: '/04-reference/data-model' },
      { text: 'API contract', link: '/04-reference/api-contract' },
      { text: 'Configuration', link: '/04-reference/configuration' },
    ],
  },
  {
    text: 'Delivery',
    audience: 'public',
    collapsed: false,
    items: [
      { text: 'Deployment guide', link: '/05-delivery/deployment-guide' },
      { text: 'Acceptance and QA', link: '/05-delivery/acceptance-and-qa' },
      { text: 'Changelog', link: '/05-delivery/changelog' },
    ],
  },
  {
    text: 'Internal engineering',
    audience: 'internal',
    collapsed: false,
    items: [
      { text: 'Workspace guide', link: '/internal/' },
      { text: 'Coding standards', link: '/internal/engineering/coding-standards' },
      { text: 'Testing strategy', link: '/internal/engineering/testing-strategy' },
    ],
  },
  {
    text: 'ADRs and RFCs',
    audience: 'internal',
    collapsed: false,
    items: [
      { text: 'ADR index', link: '/internal/adr/' },
      { text: 'ADR-0001 template', link: '/internal/adr/ADR-0001-template' },
      { text: 'RFC index', link: '/internal/rfc/' },
      { text: 'RFC-0001 template', link: '/internal/rfc/RFC-0001-template' },
    ],
  },
  {
    text: 'Runbooks',
    audience: 'internal',
    collapsed: false,
    items: [
      { text: 'Release and rollback', link: '/internal/runbooks/release-and-rollback' },
    ],
  },
];

export function resolveBuildAudience(raw?: string): BuildAudience {
  return raw?.trim().toLowerCase() === 'public' ? 'public' : 'all';
}

function isVisible(docAudience: DocAudience, buildAudience: BuildAudience): boolean {
  return buildAudience === 'all' || docAudience === 'public';
}

export function getNav(audience: BuildAudience) {
  return NAV_REGISTRY.filter((item) => isVisible(item.audience, audience)).map(
    ({ text, link, activeMatch }) => ({ text, link, activeMatch }),
  );
}

export function getSidebar(audience: BuildAudience) {
  return SIDEBAR_REGISTRY.filter((section) => isVisible(section.audience, audience)).map(
    ({ text, collapsed, items }) => ({ text, collapsed, items }),
  );
}

export function getSrcExclude(audience: BuildAudience): string[] {
  return audience === 'public' ? ['internal/**'] : [];
}

export function getOutDir(audience: BuildAudience): string {
  return audience === 'public' ? '.vitepress/dist-public' : '.vitepress/dist';
}
