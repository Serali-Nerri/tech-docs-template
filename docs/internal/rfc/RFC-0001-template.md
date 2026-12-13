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
| Reviewers | `[Replace with required reviewers]` |
| Created | 2026-12-10 |
| Target release | `{{VERSION}}` |

## Problem statement

Describe the concrete user or operational problem this proposal solves. Include measured numbers, failure modes, or current limits rather than general wishes.

## Goals and non-goals

### Goals

- `[Replace with concrete outcome 1]`
- `[Replace with concrete outcome 2]`

### Non-goals

- `[Replace with explicitly excluded item 1]`
- `[Replace with explicitly excluded item 2]`

## Proposed design

Explain the data model, public interfaces, control flow, and failure handling. Include a Mermaid diagram when multiple components interact.

### Data model changes

Describe new entities, fields, indexes, or migration steps in [Data model](/04-reference/data-model). State whether changes are backward compatible with currently deployed versions.

### Interface and contract changes

Describe breaking or additive public contract changes and required updates in [API contract](/04-reference/api-contract) or [Configuration](/04-reference/configuration).

### Error handling and edge cases

List how the design handles timeouts, partial failures, retries, and malformed input.

## Alternatives considered

| Option | Summary | Why not chosen |
| --- | --- | --- |
| Option A | `[Replace with alternative approach]` | `[Replace with concrete limitation or cost]` |
| Option B | `[Replace with status quo option]` | `[Replace with cost of inaction]` |

## Security, privacy, and operational impact

- **Security.** `[Replace with auth, access-control, input validation, or secret changes]`
- **Observability.** `[Replace with new logs, metrics, or alerts needed]`
- **Rollout plan.** `[Replace with staged rollout and rollback steps]`

## Verification plan

List the automated tests, benchmarks, and staging checks required to prove the implementation works per [Testing strategy](/internal/engineering/testing-strategy).

## Open questions

- [ ] `[Replace with question 1 requiring reviewer input]`
- [ ] `[Replace with question 2 requiring measurement or prototype]`
