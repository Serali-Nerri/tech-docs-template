# {{PROJECT_NAME}} documentation

{{PROJECT_SUMMARY}}

This repository is a reusable English technical documentation template built with VitePress, Markdown, Mermaid, and OpenAPI 3.1. It maintains internal engineering documentation and external delivery documentation in one repository and builds a clean external static site with `docs/internal/` excluded automatically.

## Features

- Single-source site metadata in `docs/.vitepress/project.meta.json`.
- Single-source navigation, sidebar, reading order, project profiles, and audience rules in `docs/.vitepress/docs.manifest.json`.
- Authoring contract and canonical ownership map in `AGENTS.md`.
- Dual-audience builds controlled by `DOCS_AUDIENCE`:
  - `npm run build` outputs the full engineering and delivery site to `docs/.vitepress/dist`.
  - `npm run build:public` excludes `docs/internal/**` and outputs the external delivery site to `docs/.vitepress/dist-public`.
- Compiled single-file Markdown review bundles (`dist-review/spec-all.md`, `dist-review/spec-public.md`) and a built-in `/review` route with one-click browser PDF export.
- Embedded OpenAPI 3.1 contract (`docs/public/openapi.yaml`) rendered inside `docs/04-reference/api-contract.md` and served at `/openapi.yaml`.
- Built-in local search, dark mode, Mermaid diagrams, and print-to-PDF CSS rules.
- Zero-dependency Node ESM scripts for project initialization, profile pruning, full-document compilation, and automated validation.

## Prerequisites

- Node.js 20 or newer (tested on Node 26)
- npm 10 or newer

## Initialize for a new project

1. Clone this repository or create a new repository from it.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Run the initialization script to replace template metadata (`{{PROJECT_NAME}}`, `{{VERSION}}`, `{{ORG_NAME}}`, `{{REPO_URL}}`, `{{PROJECT_SUMMARY}}`, `{{OWNER}}`) across `docs/`, `docs/.vitepress/project.meta.json`, `docs/public/openapi.yaml`, and `README.md`, and optionally prune chapters for your project type with `--profile`:

   ```bash
   npm run init:project -- \
     --name "Nova Engine" \
     --version "0.1.0" \
     --org "Nova Labs" \
     --repo "https://github.com/nova-labs/nova-engine" \
     --summary "Distributed task execution service." \
     --owner "Platform Team" \
     --profile service
   ```

   Running the command multiple times with the same arguments is idempotent and leaves already-updated files untouched (`0 file(s) updated`).

   Available `--profile` values:

   | Profile | Keeps | Prunes |
   | --- | --- | --- |
   | `full` (default) | All 22 chapters and `docs/public/openapi.yaml` | None |
   | `service` | Backend service, API, data model, deployment, and runbook chapters | `03-architecture/ui-design` |
   | `cli` | Overview, requirements, architecture, configuration, deployment, QA, and internal engineering chapters | `03-architecture/ui-design`, `04-reference/api-contract`, `04-reference/data-model`, `docs/public/openapi.yaml` |
   | `library` | Overview, requirements, architecture, data model, configuration, QA, changelog, and internal engineering chapters | `03-architecture/ui-design`, `04-reference/api-contract`, `05-delivery/deployment-guide`, `internal/runbooks/release-and-rollback`, `docs/public/openapi.yaml` |

   When pruning is active, `init-project.mjs` updates `docs/.vitepress/docs.manifest.json`, deletes pruned files, updates `docs/index.md` frontmatter links to surviving section entry points, and strips links to pruned pages from remaining Markdown files.

4. Fill in `[Replace with ...]` and `[YYYY-MM-DD]` placeholders across the remaining chapters, then verify zero placeholders remain:

   ```bash
   npm run check:strict
   ```

## Common commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local VitePress server with both public and internal docs |
| `npm run dev:public` | Start local VitePress server with only public external docs |
| `npm run build` | Build full site to `docs/.vitepress/dist` |
| `npm run build:public` | Build external site to `docs/.vitepress/dist-public` (excludes `internal/**`) |
| `npm run preview` | Preview built full site locally |
| `npm run preview:public` | Preview built external site locally |
| `npm run compile` | Compile full review Markdown bundle to `dist-review/spec-all.md` |
| `npm run compile:public` | Compile external delivery Markdown bundle to `dist-review/spec-public.md` |
| `npm run check` | Validate frontmatter, audience boundaries, manifest registration, links, and OpenAPI 3.1, then print a review summary |
| `npm run check:strict` | Run all checks and fail if any `{{TOKEN}}` or bracket placeholder remains |

## Directory layout

```text
.
├── AGENTS.md                          # Authoring contract, canonical ownership, and review workflow
├── .github/
│   ├── workflows/docs-ci.yml          # CI checks and dual-audience builds
│   └── pull_request_template.md       # PR documentation and reviewer checklist
├── scripts/
│   ├── lib/docs-core.mjs              # Shared manifest, frontmatter, link, and compiler helpers
│   ├── check-docs.mjs                 # Frontmatter, audience, orphan, link, and placeholder validator
│   ├── compile-docs.mjs               # Single-file Markdown review bundle generator
│   └── init-project.mjs               # Idempotent template initializer and profile pruner CLI
└── docs/
    ├── .vitepress/
    │   ├── project.meta.json          # Project name, version, summary, repo URL, owner, org
    │   ├── docs.manifest.json         # Single source of truth for nav, sidebar, profiles, and audience rules
    │   ├── manifest.ts                # Typed VitePress adapter over docs.manifest.json
    │   ├── config.mts                 # VitePress + Mermaid configuration
    │   └── theme/                     # DefaultTheme extension and print-to-PDF CSS
    ├── [view].md                      # Dynamic /review route template with Print / Export PDF button
    ├── [view].paths.ts                # Dynamic route data loader for /review
    ├── index.md                       # External landing page
    ├── 00-overview/                   # [public] Overview, glossary, roadmap
    ├── 01-getting-started/            # [public] Quickstart tutorial
    ├── 02-requirements/               # [public] Product scope and non-functional targets
    ├── 03-architecture/               # [public] System overview, security, UI design
    ├── 04-reference/                  # [public] Data model, API contract, configuration
    ├── 05-delivery/                   # [public] Deployment, acceptance/QA, changelog
    ├── public/openapi.yaml            # Single-source OpenAPI 3.1 specification
    └── internal/                      # [internal] Excluded automatically in build:public
        ├── index.md                   # Engineering workspace conventions
        ├── engineering/               # Coding standards and testing strategy
        ├── adr/                       # Architecture Decision Records
        ├── rfc/                       # Technical design proposals
        └── runbooks/                  # Release, triage, and rollback procedures
```

## Full-document review and exporting PDFs

Generate single-file Markdown bundles for offline review, diffing, or AI review:

```bash
npm run compile         # writes dist-review/spec-all.md
npm run compile:public  # writes dist-review/spec-public.md
```

Each bundle includes a cover metadata table, status breakdown, table of contents, expanded code snippets, and rewritten cross-chapter links.

Export a complete PDF directly from the browser using the built-in `/review` route:

1. Build and preview the target audience (`npm run build && npm run preview` for the full set, or `npm run build:public && npm run preview:public` for external delivery).
2. Open `/review` in Chrome or Edge.
3. Click **Print / Export PDF** in the review toolbar and save as PDF. `docs/.vitepress/theme/custom.css` hides navigation bars, sidebars, outlines, toolbars, and footers under `@media print`.
