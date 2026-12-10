---
title: "ADR-0001: Dual-audience documentation with VitePress and OpenAPI 3.1"
doc_type: adr
audience: internal
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# ADR-0001: Dual-audience documentation with VitePress and OpenAPI 3.1

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-10 |
| Owner | {{OWNER}} |
| Supersedes | None |
| Superseded by | None |

## Context

{{PROJECT_NAME}} needs technical documentation for two audiences: internal engineers who maintain the system and external stakeholders or integrators who consume or deploy it. Splitting documentation into two repositories causes drift between internal specs and external delivery documents. Shipping one unfiltered site risks exposing internal runbooks, ADRs, and RFC drafts externally.

## Decision

Store both public delivery documentation and internal engineering documentation in one VitePress repository, separated by explicit audience metadata (`audience: public` vs `audience: internal`) and directory boundary (`docs/internal/`).

- A single TypeScript manifest (`docs/.vitepress/manifest.ts`) controls navigation, sidebar visibility, `srcExclude`, and output directory based on `DOCS_AUDIENCE`.
- `npm run build` outputs the full engineering site to `docs/.vitepress/dist`.
- `npm run build:public` sets `DOCS_AUDIENCE=public`, excludes `internal/**`, and outputs a clean external site to `docs/.vitepress/dist-public`.
- `scripts/check-docs.mjs` validates frontmatter, directory boundaries, OpenAPI 3.1 presence, and zero links from public pages into `docs/internal/`.
- `docs/public/openapi.yaml` is the single OpenAPI 3.1 source embedded in `docs/04-reference/api-contract.md` and served at `/openapi.yaml`.

## Alternatives considered

### Separate public and private repositories

Rejected because shared architecture diagrams, configuration tables, and API schemas would require manual cross-repo synchronization and drift over time.

### Manual file deletion before external delivery

Rejected because manual filtering is error-prone and breaks repeatable CI builds.

## Consequences

### Positive

- One Git workflow and one PR review updates both engineering docs and external delivery docs.
- CI proves every commit produces a clean external site with zero leaked internal pages or broken cross-boundary links.

### Negative

- Authors must maintain YAML frontmatter and register new pages in `docs/.vitepress/manifest.ts`.
- Public documents cannot link directly to internal ADRs or runbooks; relevant rationale must be summarized in `docs/03-architecture/`.
