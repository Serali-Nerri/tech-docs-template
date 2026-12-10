---
title: "Testing strategy"
doc_type: explanation
audience: internal
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Testing strategy

This document explains how {{PROJECT_NAME}} structures automated verification across unit, integration, contract, and end-to-end layers so regressions fail fast in CI without brittle mocks.

## Test pyramid and ownership

Verify behavior against real contracts rather than private implementation details. Prefer small fast unit tests for pure logic and real ephemeral PostgreSQL containers for storage and HTTP handlers.

| Layer | Target scope | Dependencies | Runs on | Max runtime budget |
| --- | --- | --- | --- | --- |
| Unit | Pure domain logic, parsers, validators, state transitions | None (in-memory) | Every commit and PR | `<= 15 s` |
| Integration | HTTP handlers, SQL queries, migrations, workspace isolation | Real ephemeral PostgreSQL | Every PR | `<= 90 s` |
| Contract | Request and response payloads against `docs/public/openapi.yaml` | In-process app + OpenAPI schema | Every PR | `<= 30 s` |
| End-to-end | Full deployed stack smoke path | Containerized staging stack | Pre-release and nightly | `<= 5 min` |

## Required test invariants

Every feature PR must cover these cases where applicable:

- **Authorization boundaries.** Verify unauthenticated calls return `401`, wrong-role calls return `403`, and cross-workspace IDs return `404`.
- **Idempotency and retries.** Verify replaying a `POST` request with the same `Idempotency-Key` does not create duplicate rows.
- **State machine rules.** Verify both valid transitions and rejected invalid transitions in [Data model](/04-reference/data-model).
- **Schema migrations.** Run migrations forward from an empty database before running integration tests in CI.

## Flaky test policy

- Quarantine or fix any test that fails non-deterministically within 24 hours.
- Never mask flakiness by adding arbitrary `sleep()` calls; wait on explicit readiness probes, deterministic clocks, or completed promises.

## Release gate

No release candidate ships to production until all four checks below pass on the exact commit SHA:

1. Unit, integration, and contract test suites pass with zero skipped security or isolation tests.
2. Static analysis and dependency audit report zero critical or high findings.
3. Documentation check passes (`npm run check:strict`) and both site builds (`npm run build`, `npm run build:public`) succeed.
4. Staging smoke checks pass per [Deployment guide](/05-delivery/deployment-guide).
