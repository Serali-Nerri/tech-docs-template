# Documentation authoring contract

This repository stores product, architecture, reference, delivery, and internal engineering documentation in one VitePress project. Follow this contract whenever you add, revise, or review documentation.

## Repository model

### Dual-audience builds

Every Markdown page belongs to either the `public` or `internal` audience. Directory placement enforces the boundary.

- Pages under `docs/` outside `docs/internal/` must declare `audience: public`.
- Pages under `docs/internal/` must declare `audience: internal`.
- `npm run build` outputs the full site (public and internal pages) to `docs/.vitepress/dist`.
- `npm run build:public` sets `DOCS_AUDIENCE=public`, excludes `docs/internal/**`, and outputs the external delivery site to `docs/.vitepress/dist-public`.

### Single-source registry

`docs/.vitepress/docs.manifest.json` is the single registry for top navigation, sidebar sections, reading order, audience visibility, project profiles, and bundle inclusion. `docs/.vitepress/manifest.ts` reads this JSON file for VitePress, and `scripts/lib/docs-core.mjs` reads it for validation and compilation.

### Compiled review outputs

Three compiled outputs assemble all registered chapters in manifest reading order with expanded code snippets, normalized heading levels, and rewritten internal links:

- **Primary deliverable.** Standalone, offline double-clickable single-file HTML bundles produced by `npm run compile` (`dist-review/spec-all.html`) and `npm run compile:public` (`dist-review/spec-public.html`). Each file embeds syntax highlighting, interactive chapter filtering, dark mode, Mermaid diagrams, and a one-click **Print / Export PDF** button with zero server required.
- **Secondary Markdown bundle.** Single-file Markdown bundles written alongside the HTML output (`dist-review/spec-all.md` and `dist-review/spec-public.md`) for diffing or AI review. Pass `--format html` or `--format md` to emit only one format.
- **Secondary live route.** The built-in `/review` route rendered by `docs/[view].md` and `docs/[view].paths.ts` for browsing inside VitePress preview.

## Canonical ownership table

Each topic has one authoritative file. Other pages must link to the canonical owner instead of restating facts or copying tables.

| Topic | Canonical file | Scope owned |
| --- | --- | --- |
| Project metadata | `docs/.vitepress/project.meta.json` | Project name, version, tagline, description, owner, organization, repository URL |
| Overview and glossary | `docs/00-overview/index.md` | System background, goals, non-goals, document map, domain glossary |
| Product scope | `docs/02-requirements/product-scope.md` | User roles, functional capabilities, scope exclusions, acceptance criteria |
| Non-functional targets | `docs/02-requirements/non-functional.md` | Measurable latency, throughput, availability, security, compatibility targets |
| System architecture | `docs/03-architecture/system-overview.md` | Runtime topology, module boundaries, request flow, technology stack |
| Security and compliance | `docs/03-architecture/security-and-compliance.md` | Trust boundaries, authentication, authorization, data protection, compliance controls |
| UI design system | `docs/03-architecture/ui-design.md` | Design tokens, breakpoints, interaction states, accessibility baseline |
| Data model | `docs/04-reference/data-model.md` | Persistent entities, relationships, indexes, lifecycle transitions |
| API contract | `docs/public/openapi.yaml` and `docs/04-reference/api-contract.md` | OpenAPI 3.1 schema, HTTP conventions, auth headers, error payloads |
| Configuration | `docs/04-reference/configuration.md` | Environment variables, types, defaults, startup validation |
| Deployment | `docs/05-delivery/deployment-guide.md` | Environment prerequisites, rollout sequence, post-deploy verification |
| Acceptance and QA | `docs/05-delivery/acceptance-and-qa.md` | Verification summary, sign-off records, known release limitations |
| Testing strategy | `docs/internal/engineering/testing-strategy.md` | Unit, integration, contract, end-to-end test gates |
| Release and rollback | `docs/internal/runbooks/release-and-rollback.md` | Production release checklist, anomaly triage, rollback steps |

## Three-pass authoring workflow

Execute documentation changes in three ordered passes so downstream chapters reference stable terms and boundaries.

### Pass 1. Foundation

1. Update `docs/.vitepress/project.meta.json` with accurate project identity, version, summary, owner, organization, and repository URL.
2. Complete `docs/00-overview/index.md` with system goals, non-goals, and canonical domain glossary terms.
3. Define user roles, functional scope, and exclusions in `docs/02-requirements/product-scope.md`.
4. Document system boundaries, components, and request flows in `docs/03-architecture/system-overview.md`.

### Pass 2. Chapters

1. Work through the remaining chapters in the exact order listed under `sections` in `docs/.vitepress/docs.manifest.json`.
2. Link to canonical owners from the table above instead of duplicating requirements, schemas, environment variables, or architecture details.
3. Update `status` (`draft`, `review`, or `published`) and `updated` (`YYYY-MM-DD`) in each edited file's YAML frontmatter.
4. Keep `docs/public/openapi.yaml` synchronized with `docs/04-reference/api-contract.md` when API endpoints change.

### Pass 3. Verification and review handoff

1. Run the full verification and compilation sequence:

   ```bash
   npm run check:strict
   npm run compile
   npm run compile:public
   npm run build
   npm run build:public
   ```

2. Confirm `npm run check:strict` exits with code 0 and reports zero unresolved tokens and zero unresolved bracket placeholders.
3. Inspect the generated standalone HTML review document (`dist-review/spec-all.html` for internal review or `dist-review/spec-public.html` for external delivery) by opening it directly in a browser.
4. Hand the reviewer three concrete items:
   - The standalone HTML review file path (`dist-review/spec-all.html` or `dist-review/spec-public.html`) for direct offline review and PDF export.
   - The companion Markdown bundle (`dist-review/spec-all.md` or `dist-review/spec-public.md`) and optional `/review` preview URL from `npm run preview` or `npm run preview:public`.
   - A chapter-by-chapter delta summary listing what changed in each updated page.

## Non-negotiable rules

- Never link a `public` document to any target inside `docs/internal/`. `npm run check` fails on any cross-boundary link.
- Register every new content page in `docs/.vitepress/docs.manifest.json`. Unregistered Markdown files fail orphan detection in `npm run check`.
- Remove every `{{TOKEN}}` and bracket placeholder (`[Replace with ...]`, `[YYYY-MM-DD]`, `[TBD]`, `[TODO...]`) before marking work ready for review. `npm run check:strict` fails if any placeholder remains.
- Include valid YAML frontmatter (`audience`, `status`, `owner`, `updated` on every page, plus `title` on every non-home page). `doc_type` is optional and must match an allowed value when present.
- Keep `docs/public/openapi.yaml` at OpenAPI `3.1.0` whenever `/04-reference/api-contract` is registered in `docs/.vitepress/docs.manifest.json`.
