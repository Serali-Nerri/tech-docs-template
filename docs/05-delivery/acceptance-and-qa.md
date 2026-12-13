---
title: "Acceptance and QA"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Acceptance and QA

This document owns the verification summary, acceptance checklist, known release limitations, and sign-off records for {{PROJECT_NAME}}.

## Verification summary

Replace every placeholder with measured results from the release candidate build before delivery.

| Test layer | Scope | Result | Evidence link |
| --- | --- | --- | --- |
| Unit tests | Core domain logic, parsing, and validation | `[Replace with pass/fail count]` | `[Replace with CI run link]` |
| Integration tests | Component boundaries and external dependencies | `[Replace with pass/fail count]` | `[Replace with CI run link]` |
| Contract or interface tests | Public interfaces validated against documented contracts | `[Replace with result]` | `[Replace with report link]` |
| Performance test | Targets in [Non-functional targets](/02-requirements/non-functional) | `[Replace with measured result]` | `[Replace with benchmark link]` |
| Security scan | Static analysis, dependency audit, and artifact scan | `[Replace with findings summary]` | `[Replace with scan report link]` |

## Acceptance checklist

Every item below must pass before marking a release accepted:

- [ ] All capabilities in [Product scope](/02-requirements/product-scope) verified against the release candidate.
- [ ] Operational targets in [Non-functional targets](/02-requirements/non-functional) measured and met.
- [ ] Zero unresolved critical or high security findings per [Security and compliance](/03-architecture/security-and-compliance).
- [ ] Installation and upgrade paths verified per [Deployment guide](/05-delivery/deployment-guide).
- [ ] Public documentation passes `npm run check:strict` and `npm run build:public`.
- [ ] Release notes updated in [Changelog](/05-delivery/changelog).

## Known limitations

Document accepted defects or operational boundaries explicitly so recipients know what to expect.

| ID | Limitation | Workaround | Planned resolution |
| --- | --- | --- | --- |
| `LIM-01` | `[Replace with limitation or state "None for this release"]` | `[Replace with workaround]` | `[Replace with target version]` |

## Sign-off record

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Engineering owner | {{OWNER}} | `[YYYY-MM-DD]` | `[Replace with Pending or Approved]` |
| QA lead | `[Replace with reviewer name]` | `[YYYY-MM-DD]` | `[Replace with Pending or Approved]` |
| Stakeholder | `[Replace with approver name]` | `[YYYY-MM-DD]` | `[Replace with Pending or Approved]` |
