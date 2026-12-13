---
title: "ADR index"
doc_type: adr
audience: internal
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Architecture decision records

Architecture Decision Records (ADRs) capture significant technical choices for {{PROJECT_NAME}}, the context behind them, and the trade-offs accepted at the time.

## When to write an ADR

Write an ADR when a decision is expensive to reverse or affects multiple modules:

- Adopting or replacing a storage engine, queue, runtime, or core dependency
- Changing authentication, authorization, or isolation models
- Establishing public interface versioning, pagination, or error schema conventions
- Choosing deployment topology or disaster recovery mechanisms

## Lifecycle rules

- Number ADRs sequentially (`ADR-0001`, `ADR-0002`, `ADR-0003`). Never reuse numbers.
- Treat accepted ADRs as immutable history. When a later decision replaces an earlier one, add a new ADR that marks the old record `Superseded by ADR-XXXX`.
- Register every new ADR in `docs/.vitepress/docs.manifest.json` and in the decision log below.

## Decision log

| ID | Title | Status | Date | Owner |
| --- | --- | --- | --- | --- |
| [ADR-0001](/internal/adr/ADR-0001-template) | Dual-audience documentation with VitePress and single-source manifest | Accepted | 2026-12-10 | {{OWNER}} |
