---
title: "RFC index"
doc_type: rfc
audience: internal
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Requests for comments (RFCs)

RFCs align engineers on non-trivial technical designs for {{PROJECT_NAME}} before code is written. Use an RFC to debate trade-offs early, not to document finished code after the fact.

## Lifecycle states

```mermaid
stateDiagram-v2
    [*] --> Draft: Author opens RFC PR
    Draft --> Review: Ready for team feedback
    Review --> Draft: Major revisions requested
    Review --> Accepted: Approved by owners
    Review --> Rejected: Proposal declined
    Accepted --> Implemented: Shipped and verified
```

| State | Meaning |
| --- | --- |
| `Draft` | Work in progress. Author is still refining constraints and alternatives. |
| `Review` | Open for formal critique. Reviewers focus on risks, edge cases, and simpler options. |
| `Accepted` | Approved for implementation. Distill permanent architectural choices into an ADR if needed. |
| `Rejected` | Explicitly closed with recorded rationale so future authors avoid repeating dead ends. |
| `Implemented` | Shipped to production and linked to the landing pull requests. |

## Authoring workflow

1. Copy `RFC-0001-template.md` to `RFC-XXXX-short-slug.md` with the next sequential number.
2. Register the new file in `docs/.vitepress/docs.manifest.json` and the table below.
3. Open a pull request for review and resolve open questions before writing implementation code.

## RFC registry

| ID | Title | State | Date | Author |
| --- | --- | --- | --- | --- |
| [RFC-0001](/internal/rfc/RFC-0001-template) | Technical design proposal template | Draft | 2026-12-10 | {{OWNER}} |
