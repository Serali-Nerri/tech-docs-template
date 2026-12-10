---
title: "RFC-0001: Technical design proposal template"
doc_type: rfc
audience: internal
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# RFC-0001: Technical design proposal template

| Field | Value |
| --- | --- |
| State | Draft |
| Author | {{OWNER}} |
| Reviewers | `[List required reviewers]` |
| Created | 2026-12-10 |
| Target release | `[v1.x.0]` |

## Problem statement

Describe the concrete user or operational problem this proposal solves. Include measured numbers, failure modes, or current limits rather than general wishes.

## Goals and non-goals

### Goals

- `[Concrete outcome 1]`
- `[Concrete outcome 2]`

### Non-goals

- `[Explicitly excluded item 1]`
- `[Explicitly excluded item 2]`

## Proposed design

Explain the data model, public interfaces, control flow, and failure handling. Include a Mermaid diagram when multiple components interact.

### Data model changes

Describe new tables, columns, indexes, or migration steps. State whether migrations are backward compatible with currently deployed replicas.

### API and contract changes

Describe endpoint changes, status codes, and updates required in `docs/public/openapi.yaml` and [API contract](/04-reference/api-contract).

### Error handling and edge cases

List how the design handles timeouts, partial failures, duplicate retries, and malformed input.

## Alternatives considered

| Option | Summary | Why not chosen |
| --- | --- | --- |
| Option A | `[Describe alternative approach]` | `[Concrete limitation or cost]` |
| Option B | `[Do nothing / keep current behavior]` | `[Concrete cost of inaction]` |

## Security, privacy, and operational impact

- **Security.** `[Auth, workspace isolation, input validation, or secret changes]`
- **Observability.** `[New logs, metrics, or alerts needed]`
- **Rollout plan.** `[Feature flag, staged rollout, and rollback steps]`

## Verification plan

List the exact automated tests, load checks, and staging smoke tests required to prove the implementation works.

## Open questions

- [ ] `[Question 1 requiring reviewer input]`
- [ ] `[Question 2 requiring measurement or prototype]`
