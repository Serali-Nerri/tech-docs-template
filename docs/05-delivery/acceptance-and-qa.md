---
title: "Acceptance and QA"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Acceptance and QA

This document records the verification summary, acceptance criteria sign-off, and known limitations for a release of {{PROJECT_NAME}}.

## Verification summary

Replace bracketed entries with measured results from the release candidate build before delivery.

| Test layer | Scope | Result | Evidence link |
| --- | --- | --- | --- |
| Unit tests | Domain rules, validation, serialization | `[0 failed / N passed]` | `[Link to CI run]` |
| Integration tests | PostgreSQL queries, migrations, auth middleware | `[0 failed / N passed]` | `[Link to CI run]` |
| Contract tests | Endpoints validated against `/openapi.yaml` | `[Pass]` | `[Link to contract report]` |
| Load and soak test | Target RPS and `p95` latency from [Non-functional targets](/02-requirements/non-functional) | `[p95 = XX ms]` | `[Link to load report]` |
| Security scan | Static analysis, dependency audit, container image scan | `[0 critical / 0 high]` | `[Link to scan report]` |

## Acceptance checklist

Every item below must pass before marking a release accepted.

- [ ] All requirements in [Product scope](/02-requirements/product-scope) verified in staging.
- [ ] Performance and startup targets in [Non-functional targets](/02-requirements/non-functional) measured and met.
- [ ] Zero unresolved critical or high security vulnerabilities.
- [ ] Clean installation and upgrade path verified per [Deployment guide](/05-delivery/deployment-guide).
- [ ] Public documentation site builds cleanly (`npm run build:public`) with zero broken links.
- [ ] Release notes updated in [Changelog](/05-delivery/changelog).

## Known limitations

Document any accepted defects or operational limits explicitly so recipients are never surprised after handoff.

| ID | Limitation | Workaround | Planned resolution |
| --- | --- | --- | --- |
| `LIM-01` | `[Replace with real limitation or state "None for this release"]` | `[Workaround]` | `[Target version]` |

## Sign-off record

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Engineering owner | {{OWNER}} | `[YYYY-MM-DD]` | `[Pending / Approved]` |
| QA lead | `[Name]` | `[YYYY-MM-DD]` | `[Pending / Approved]` |
| Stakeholder / Client | `[Name]` | `[YYYY-MM-DD]` | `[Pending / Approved]` |
