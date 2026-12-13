---
title: "Internal engineering workspace"
doc_type: overview
audience: internal
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
prev: false
---

# Internal engineering workspace

Documents under `docs/internal/` belong exclusively to engineering maintenance for {{PROJECT_NAME}}. Running `npm run build:public` (`DOCS_AUDIENCE=public`) excludes this entire directory from the external delivery site automatically.

## Audience boundary rules

Follow these two rules on every pull request:

1. Keep external specifications, onboarding guides, reference contracts, and delivery records outside `docs/internal/` with `audience: public`.
2. Keep engineering standards, ADRs, RFCs, and operational runbooks inside `docs/internal/` with `audience: internal`.

Never link from a `public` document to an `internal` document. `npm run check` fails CI whenever a public page references `/internal/` or a relative path resolving inside `docs/internal/`.

## Frontmatter schema

Every Markdown file under `docs/` starts with YAML frontmatter:

```yaml
---
title: "Document title"
doc_type: overview | tutorial | how-to | reference | explanation | adr | rfc | runbook
audience: public | internal
status: template | draft | review | published
owner: "Engineering Team"
updated: "2026-12-10"
---
```

`doc_type` is optional. When present, use one value per page:

- `overview`: Orientation pages, glossaries, roadmaps, and indexes.
- `tutorial`: Step-by-step learning guides with expected output at every step.
- `how-to`: Task procedures for an engineer who already knows the domain.
- `reference`: Dry facts for lookup (tables, schemas, flags, contracts).
- `explanation`: Context, architecture rationale, trade-offs, and constraints.
- `adr`: Immutable architecture decision records.
- `rfc`: Technical design proposals before implementation.
- `runbook`: Operational checklists for releases, incidents, and recovery.

## Internal sections

| Section | Purpose | Entry point |
| --- | --- | --- |
| Coding standards | Repository conventions, style rules, commit format, and PR checklist | [Coding standards](/internal/engineering/coding-standards) |
| Testing strategy | Automated test pyramid, required invariants, and release gates | [Testing strategy](/internal/engineering/testing-strategy) |
| Architecture decisions | Permanent log of architectural choices and trade-offs | [ADR index](/internal/adr/) |
| Design proposals | Structured design reviews before major work starts | [RFC index](/internal/rfc/) |
| Operations | Repeatable release, triage, and rollback procedures | [Release and rollback](/internal/runbooks/release-and-rollback) |
