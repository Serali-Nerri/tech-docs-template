---
title: "Release and rollback runbook"
doc_type: runbook
audience: internal
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Release and rollback runbook

Use this runbook to cut a production release of {{PROJECT_NAME}}, triage post-release anomalies, and roll back cleanly when error budgets degrade.

## Pre-release checklist

Complete every item before tagging a release:

- [ ] All CI gates pass on `main` (unit, integration, contract, and `npm run check:strict`).
- [ ] Database migrations are verified backward compatible with the currently running release.
- [ ] [Changelog](/05-delivery/changelog) lists every breaking change, configuration addition, and bug fix.
- [ ] Staging deployment passed smoke tests in [Deployment guide](/05-delivery/deployment-guide).
- [ ] On-call owner confirmed active monitoring access to logs, metrics, and alert channels.

## Release procedure

1. Cut an annotated Git tag on the verified commit SHA:

   ```bash
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push origin vX.Y.Z
   ```

2. Wait for the release pipeline to build, sign, and publish the container image digest.
3. Capture a manual PostgreSQL snapshot labeled `pre-vX.Y.Z`.
4. Run the forward database migration job and confirm exit code `0`.
5. Trigger the rolling deployment using the immutable image digest.
6. Verify `/health` returns HTTP `200` with the expected version string on all replicas.
7. Watch dashboards for 15 minutes:
   - HTTP `5xx` error rate stays below `0.5%`
   - `p95` API latency stays within [Non-functional targets](/02-requirements/non-functional)
   - Database connection pool saturation stays below `80%`

## Incident triage flow

When post-release metrics breach thresholds, decide within 5 minutes whether to roll back immediately:

1. Check recent structured error logs filtered by `level=error` and new release version.
2. Verify whether the failure is isolated to a misconfigured environment variable, a failing downstream dependency, or an application regression.
3. If HTTP `5xx` rate exceeds `1%` for 3 consecutive minutes or data integrity is at risk, roll back first and debug afterward.

## Rollback procedure

Because schema migrations follow expand-and-contract rules, rolling back the application image is safe without running destructive down-migrations.

1. Redeploy the previous known-good container image digest:

   ```bash
   [Replace with orchestrator rollback command, e.g. kubectl rollout undo deployment/app]
   ```

2. Confirm all replicas pass `/health` and serve the previous version string.
3. Verify error rate and `p95` latency return to baseline over 10 minutes.
4. Only restore from the `pre-vX.Y.Z` database snapshot if a write bug corrupted persisted data; restoring a snapshot drops writes committed after the snapshot timestamp and requires incident commander approval.
5. Open a follow-up incident review within 24 hours documenting root cause, detection gap, and preventive test coverage.
