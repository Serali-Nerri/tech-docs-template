---
title: "Roadmap and status"
doc_type: overview
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Roadmap and status

Track active releases, planned milestones, and verified deliverables for {{PROJECT_NAME}}. Update this page before every milestone review or external handoff.

## Current release summary

| Field | Value |
| --- | --- |
| Current version | `v1.0.0` |
| Release date | `[YYYY-MM-DD]` |
| Lifecycle state | Active development |
| Primary owner | {{OWNER}} |
| Support channel | `[Replace with issue tracker or team alias]` |

## Milestone plan

Keep milestones tied to concrete deliverables and exit evidence rather than vague themes.

| Milestone | Target date | Status | Key deliverables | Exit evidence |
| --- | --- | --- | --- | --- |
| `M1: Core API and storage` | `[YYYY-MM-DD]` | Complete | CRUD endpoints, schema migrations, health checks | Passing integration suite and OpenAPI contract |
| `M2: Security and observability` | `[YYYY-MM-DD]` | In progress | Bearer auth, structured logs, metrics export | Security review checklist and load test report |
| `M3: Production delivery` | `[YYYY-MM-DD]` | Planned | Container image, deployment guide, QA sign-off | Staging deployment and [Acceptance and QA](/05-delivery/acceptance-and-qa) |

## Deliverable inventory

Record every artifact handed over to stakeholders or downstream integrators.

| Deliverable | Format | Location | Owner | Status |
| --- | --- | --- | --- | --- |
| Application container image | OCI image | `[Replace with registry URI]` | {{OWNER}} | Planned |
| OpenAPI 3.1 contract | YAML | [/openapi.yaml](/openapi.yaml) | {{OWNER}} | Ready |
| Deployment guide | Markdown | [Deployment guide](/05-delivery/deployment-guide) | {{OWNER}} | Ready |
| QA sign-off record | Markdown | [Acceptance and QA](/05-delivery/acceptance-and-qa) | {{OWNER}} | Draft |

## Known risks and dependencies

| Risk or dependency | Impact | Mitigation | Owner |
| --- | --- | --- | --- |
| Upstream identity provider latency | Elevated p99 latency on authenticated requests | Cache JWKS keys in memory with bounded TTL | {{OWNER}} |
| Schema migration lock duration | Write stalls during zero-downtime upgrade | Use expand-and-contract migrations without blocking table locks | {{OWNER}} |
