---
title: "Project overview"
doc_type: overview
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Project overview

{{PROJECT_NAME}} is maintained by {{ORG_NAME}}. {{PROJECT_SUMMARY}}

Use this page to orient new stakeholders, integrators, and engineers before they read detailed specifications.

## Background

Describe the business problem or operational constraint that led to building {{PROJECT_NAME}}. State what happened before this system existed, which bottleneck or failure mode mattered, and why an off-the-shelf tool did not fit.

- Problem statement: `[Replace with the core problem in two concrete sentences.]`
- Primary users: `[Replace with target operator or customer roles.]`
- Repository: `{{REPO_URL}}`

## Goals

List measurable outcomes that define success for {{PROJECT_NAME}}.

1. `[Replace with primary functional outcome and target metric.]`
2. `[Replace with operational reliability or latency target.]`
3. `[Replace with integration or delivery requirement.]`

## Non-goals

Name capabilities that {{PROJECT_NAME}} explicitly excludes so readers do not assume hidden support.

- `[Replace with out-of-scope workflow or unsupported platform.]`
- `[Replace with adjacent problem owned by another system.]`

## Document map

Read the documentation set in the order that matches your task.

| Section | Purpose | Start here |
| --- | --- | --- |
| Getting started | Install dependencies and run a working local instance | [Quickstart](/01-getting-started/quickstart) |
| Requirements | Review user roles, functional scope, and operational targets | [Product scope](/02-requirements/product-scope) |
| Architecture | Inspect components, trust boundaries, and UI specifications | [System overview](/03-architecture/system-overview) |
| Reference | Look up data models, HTTP endpoints, and runtime variables | [API contract](/04-reference/api-contract) |
| Delivery | Deploy to production, verify acceptance, and review releases | [Deployment guide](/05-delivery/deployment-guide) |

## Glossary

Define domain terms once and use the same term across every document.

| Term | Definition |
| --- | --- |
| Workspace | Isolated tenant boundary that owns items, credentials, and audit records. |
| Item | Primary domain record managed through the HTTP API and stored in the relational database. |
| Idempotency key | Client-supplied unique header used to retry write requests without creating duplicate records. |
| Delivery build | Public static documentation output generated with `DOCS_AUDIENCE=public`. |
