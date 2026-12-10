# {{PROJECT_NAME}} documentation

{{PROJECT_SUMMARY}}

This repository is a reusable English technical documentation template built with VitePress, Markdown, Mermaid, and OpenAPI 3.1. It maintains internal engineering documentation and external delivery documentation in one repository and builds a clean external static site with `docs/internal/` excluded automatically.

## Features

- Single-source site metadata in `docs/.vitepress/project.meta.json`.
- Single-source navigation, sidebar, and audience rules in `docs/.vitepress/manifest.ts`.
- Dual-audience builds controlled by `DOCS_AUDIENCE`:
  - `npm run build` outputs the full engineering and delivery site to `docs/.vitepress/dist`.
  - `npm run build:public` excludes `docs/internal/**` and outputs the external delivery site to `docs/.vitepress/dist-public`.
- Embedded OpenAPI 3.1 contract (`docs/public/openapi.yaml`) rendered inside `docs/04-reference/api-contract.md` and served at `/openapi.yaml`.
- Built-in local search, dark mode, Mermaid diagrams, and print-to-PDF CSS rules.
- Zero-dependency Node ESM scripts for project initialization and automated documentation checks.

## Prerequisites

- Node.js 20 or newer (tested on Node 26)
- npm 10 or newer

## Initialize for a new project

1. Clone this repository or create a new repository from it.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Run the initialization script to replace template metadata and placeholders across `docs/`, `docs/.vitepress/project.meta.json`, `docs/public/openapi.yaml`, and `README.md`:

   ```bash
   npm run init:project -- \
     --name "Nova Engine" \
     --org "Nova Labs" \
     --repo "https://github.com/nova-labs/nova-engine" \
     --summary "Distributed task execution service." \
     --owner "Platform Team"
   ```

   Running the command multiple times with the same arguments is idempotent and leaves already-updated files untouched.

4. Verify zero leftover template placeholders remain:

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
| `npm run check` | Validate frontmatter, directory boundaries, manifest links, links, and OpenAPI 3.1 |
| `npm run check:strict` | Run all checks and fail if any template placeholder token remains |

## Directory layout

```text
.
├── .github/
│   ├── workflows/docs-ci.yml      # CI checks and dual-audience builds
│   └── pull_request_template.md   # PR documentation checklist
├── scripts/
│   ├── check-docs.mjs             # Frontmatter, audience-boundary, and link validator
│   └── init-project.mjs           # Idempotent template initializer CLI
└── docs/
    ├── .vitepress/
    │   ├── project.meta.json      # Project name, summary, repo URL, owner, org
    │   ├── manifest.ts            # Single source of truth for nav, sidebar, audience rules
    │   ├── config.mts             # VitePress + Mermaid configuration
    │   └── theme/                 # DefaultTheme extension and print-to-PDF CSS
    ├── index.md                   # External landing page
    ├── 00-overview/               # [public] Overview, glossary, roadmap
    ├── 01-getting-started/        # [public] Quickstart tutorial
    ├── 02-requirements/           # [public] Product scope and non-functional targets
    ├── 03-architecture/           # [public] System overview, security, UI design
    ├── 04-reference/              # [public] Data model, API contract, configuration
    ├── 05-delivery/               # [public] Deployment, acceptance/QA, changelog
    ├── public/openapi.yaml        # Single-source OpenAPI 3.1 specification
    └── internal/                  # [internal] Excluded automatically in build:public
        ├── index.md               # Engineering workspace conventions
        ├── engineering/           # Coding standards and testing strategy
        ├── adr/                   # Architecture Decision Records
        ├── rfc/                   # Technical design proposals
        └── runbooks/              # Release, triage, and rollback procedures
```

## Exporting clean PDFs

Build and preview either site (`npm run preview:public` for external delivery), open any page in Chrome or Edge, and print to PDF. `docs/.vitepress/theme/custom.css` hides navigation bars, sidebars, outlines, and footers under `@media print`.
