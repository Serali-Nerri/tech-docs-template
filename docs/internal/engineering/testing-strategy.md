---
title: "Testing strategy"
doc_type: explanation
audience: internal
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Testing strategy

This document owns the automated verification pyramid, required test invariants, flaky test policy, and release gates for {{PROJECT_NAME}}.

## Test pyramid and ownership

Verify behavior against public contracts rather than private implementation details. Prefer fast unit tests for pure logic and real ephemeral dependencies for boundary tests.

| Layer | Target scope | Dependencies | Runs on | Max runtime budget |
| --- | --- | --- | --- | --- |
| Unit | Pure domain logic, parsers, validators, state transitions | None (in-memory) | Every commit and PR | `[Replace with budget, such as <= 15 s]` |
| Integration | Entry boundaries, persistence queries, migrations, access controls | `[Replace with ephemeral test dependencies]` | Every PR | `[Replace with budget, such as <= 90 s]` |
| Contract or interface | Public contracts against documented schemas or fixtures | In-process runtime | Every PR | `[Replace with budget, such as <= 30 s]` |
| End-to-end | Full packaged or deployed workflow smoke path | `[Replace with target environment]` | Pre-release and nightly | `[Replace with budget, such as <= 5 min]` |

## Required test invariants

Every feature pull request must cover these cases where applicable:

- **Access and trust boundaries.** Verify controls defined in [Security and compliance](/03-architecture/security-and-compliance) fail closed on unauthorized or malformed input.
- **State transitions.** Verify valid and rejected lifecycle transitions documented in [Data model](/04-reference/data-model).
- **Configuration validation.** Verify missing or invalid variables from [Configuration](/04-reference/configuration) abort startup with a clear error.
- **Backward compatibility.** Verify additive changes do not break existing callers or stored data.

## Flaky test policy

- Quarantine or fix any non-deterministic test within 24 hours.
- Never mask flakiness with arbitrary `sleep()` calls; wait on explicit readiness checks, deterministic clocks, or completed events.

## Release gate

No release candidate ships until all checks below pass on the exact commit SHA:

1. Automated test layers pass with zero skipped security or boundary checks.
2. Static analysis and dependency audits report zero unresolved critical or high findings.
3. Documentation checks pass (`npm run check:strict`) and both site builds (`npm run build`, `npm run build:public`) succeed.
4. Release smoke checks and sign-off records are completed per [Deployment guide](/05-delivery/deployment-guide) and [Acceptance and QA](/05-delivery/acceptance-and-qa).
