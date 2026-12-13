import { readFileSync } from 'node:fs';

export type BuildAudience = 'all' | 'public';
export type DocAudience = 'public' | 'internal';
export type ProjectProfile = 'full' | 'service' | 'cli' | 'library';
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
  summary: string;
  required: boolean;
  profiles: ProjectProfile[];
  includeInBundle?: boolean;
}

export interface SidebarSection {
  id: string;
  text: string;
  audience: DocAudience;
  collapsed?: boolean;
  items: SidebarItem[];
}

export interface DocsManifest {
  nav: NavItem[];
  sections: SidebarSection[];
}

export interface CompiledChapter extends SidebarItem {
  sectionId: string;
  sectionText: string;
  audience: DocAudience;
}

const manifestPath = new URL('./docs.manifest.json', import.meta.url);
const MANIFEST = JSON.parse(readFileSync(manifestPath, 'utf8')) as DocsManifest;

export const NAV_REGISTRY: readonly NavItem[] = MANIFEST.nav;
export const SIDEBAR_REGISTRY: readonly SidebarSection[] = MANIFEST.sections;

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
    ({ text, collapsed, items }) => ({
      text,
      collapsed,
      items: items.map(({ text: itemText, link }) => ({ text: itemText, link })),
    }),
  );
}

export function getCompiledChapters(audience: BuildAudience): CompiledChapter[] {
  const chapters: CompiledChapter[] = [];
  for (const section of SIDEBAR_REGISTRY) {
    if (!isVisible(section.audience, audience)) {
      continue;
    }
    for (const item of section.items) {
      if (item.includeInBundle === false) {
        continue;
      }
      chapters.push({
        ...item,
        sectionId: section.id,
        sectionText: section.text,
        audience: section.audience,
      });
    }
  }
  return chapters;
}

export function getSrcExclude(audience: BuildAudience): string[] {
  return audience === 'public' ? ['internal/**'] : [];
}

export function getOutDir(audience: BuildAudience): string {
  return audience === 'public' ? '.vitepress/dist-public' : '.vitepress/dist';
}
