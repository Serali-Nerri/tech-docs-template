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
- Standalone, offline HTML review documents (`dist-review/spec-all.html`, `dist-review/spec-public.html`) with searchable chapter navigation, companion Markdown bundles, and the built-in `/review` route.
- Embedded OpenAPI 3.1 contract (`docs/public/openapi.yaml`) rendered inside `docs/04-reference/api-contract.md` and served at `/openapi.yaml`.
- Built-in local search, dark mode, Mermaid diagrams, LaTeX math, and responsive tables.
- Node ESM scripts for project initialization, profile pruning, full-document compilation, and automated validation.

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
| `npm run compile` | Compile full review standalone HTML (`dist-review/spec-all.html`) and companion Markdown (`dist-review/spec-all.md`) |
| `npm run compile:public` | Compile external delivery standalone HTML (`dist-review/spec-public.html`) and companion Markdown (`dist-review/spec-public.md`) |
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
│   ├── lib/
│   │   ├── docs-core.mjs              # Shared manifest, frontmatter, link, and compiler helpers
│   │   ├── markdown.mjs               # Markdown rendering rules shared by the site and offline HTML
│   │   └── render-html.mjs            # Self-contained offline HTML renderer
│   ├── check-docs.mjs                 # Frontmatter, audience, orphan, link, and placeholder validator
│   ├── compile-docs.mjs               # Single-file HTML and Markdown review bundle generator
│   └── init-project.mjs               # Idempotent template initializer and profile pruner CLI
└── docs/
    ├── .vitepress/
    │   ├── project.meta.json          # Project name, version, summary, repo URL, owner, org
    │   ├── docs.manifest.json         # Single source of truth for nav, sidebar, profiles, and audience rules
    │   ├── manifest.ts                # Typed VitePress adapter over docs.manifest.json
    │   ├── config.mts                 # VitePress, MathJax, and Mermaid configuration
    │   └── theme/                     # DefaultTheme extension and shared document layout
    ├── [view].md                      # Dynamic /review route template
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

## Full-document review

Generate self-contained, double-clickable single-file HTML review documents (zero server required, 100% offline) alongside companion Markdown bundles:

```bash
npm run compile         # writes dist-review/spec-all.html and dist-review/spec-all.md
npm run compile:public  # writes dist-review/spec-public.html and dist-review/spec-public.md
```

Pass `--format html` or `--format md` to emit only one format (for example, `node scripts/compile-docs.mjs --format html`).

Open either HTML file directly in a browser. Each document includes a searchable chapter sidebar, cover metadata, a status breakdown, highlighted code snippets, diagrams, formulas, cross-chapter links, and light and dark themes.

For live browsing, open `/review` via `npm run preview` or `npm run preview:public`. Use the companion `.md` bundle for diffing and AI review.

## Formulas and wide tables

Use `$...$` for inline math in prose or table cells. Put `$$` on separate lines around a display equation:

```md
For $n$ observations, the mean is:

$$
\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i
$$
```

VitePress and the standalone compiler render formulas as embedded SVGs at build time. No network connection is needed to view them. Use backticks to show formula source and escape literal dollar signs in prose (for example, `\$20`).

Write tables in standard Markdown. Each top-level table can use the space beside the text column without changing the width of paragraphs or other tables. If a table still does not fit, scroll inside it to reach the remaining columns. To force a particular table to use all available space, wrap it in `<div class="wide-table">` and `</div>`, leaving a blank line between each tag and the Markdown.
