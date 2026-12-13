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

Use this page to orient stakeholders, integrators, and engineers before reading detailed specifications.

## Background

Describe the operational problem or constraint that led to building {{PROJECT_NAME}}. State what happened before this system existed, which failure mode mattered, and why an existing tool did not fit.

- Problem statement: `[Replace with the core problem in two concrete sentences]`
- Primary users: `[Replace with target operator, developer, or customer roles]`
- Repository: `{{REPO_URL}}`

## Goals

List measurable outcomes that define success for {{PROJECT_NAME}}.

1. `[Replace with primary functional outcome and target metric]`
2. `[Replace with operational reliability or latency target]`
3. `[Replace with integration, portability, or delivery requirement]`

## Non-goals

Name capabilities that {{PROJECT_NAME}} excludes so readers do not assume hidden support.

- `[Replace with out-of-scope workflow or unsupported platform]`
- `[Replace with adjacent problem owned by another system]`

## Document map

Read the public documentation set in the order that matches your task.

| Section | Document | Purpose |
| --- | --- | --- |
| Overview | [Roadmap and status](/00-overview/roadmap-and-status) | Active release milestones, deliverables, and risk log |
| Getting started | [Quickstart](/01-getting-started/quickstart) | Local setup, first run, and verification steps |
| Requirements | [Product scope](/02-requirements/product-scope) | User roles, functional capabilities, and scope exclusions |
| Requirements | [Non-functional targets](/02-requirements/non-functional) | Measurable performance, availability, and compatibility targets |
| Architecture | [System overview](/03-architecture/system-overview) | Runtime topology, module boundaries, and technology stack |
| Architecture | [Security and compliance](/03-architecture/security-and-compliance) | Trust boundaries, access controls, and data protection |
| Architecture | [UI design system](/03-architecture/ui-design) | Design tokens, layout breakpoints, view states, and accessibility |
| Reference | [Data model](/04-reference/data-model) | Persistent entities, relationships, indexes, and state transitions |
| Reference | [API contract](/04-reference/api-contract) | Public HTTP conventions, error payloads, and OpenAPI 3.1 schema |
| Reference | [Configuration](/04-reference/configuration) | Runtime environment variables, defaults, and secret rules |
| Delivery | [Deployment guide](/05-delivery/deployment-guide) | Infrastructure prerequisites, rollout steps, and smoke checks |
| Delivery | [Acceptance and QA](/05-delivery/acceptance-and-qa) | Verification summary, acceptance checklist, and sign-off records |
| Delivery | [Changelog](/05-delivery/changelog) | Chronological record of releases and breaking changes |
| Review | [Full review](/review) | Compiled single-page view of all registered chapters with PDF export |

## Glossary

Define domain terms once here and reuse the exact same term across every chapter.

| Term | Definition |
| --- | --- |
| `[Replace with primary domain term]` | `[Replace with concise definition]` |
| `[Replace with secondary domain term]` | `[Replace with concise definition]` |
| Delivery build | Public static documentation output built with `DOCS_AUDIENCE=public`. |
