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

- [ ] All CI gates in [Testing strategy](/internal/engineering/testing-strategy) pass on the release commit, including `npm run check:strict`.
- [ ] Storage or interface migrations are verified backward compatible with the currently running release.
- [ ] [Changelog](/05-delivery/changelog) lists every breaking change, configuration addition, and bug fix.
- [ ] Staging verification passed smoke checks in [Deployment guide](/05-delivery/deployment-guide).
- [ ] On-call owner confirmed access to logs, metrics, and alert channels.

## Release procedure

1. Cut an annotated Git tag on the verified commit SHA:

   ```bash
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push origin vX.Y.Z
   ```

2. Wait for the release pipeline to build, sign, and publish the release artifact.
3. Capture a pre-release backup or snapshot labeled `pre-vX.Y.Z` if persistent state exists.
4. Run forward migrations or pre-deploy steps and confirm exit code `0`.
   - Pre-deploy command: `[Replace with pre-deploy command or state "Not applicable"]`
5. Trigger the staged or rolling rollout using the immutable release artifact.
6. Confirm health checks pass and report the expected release version on all instances.
7. Monitor dashboards during the observation window (`[Replace with observation duration, such as 15 minutes]`):
   - Error rate stays within `[Replace with error rate threshold]`
   - Latency stays within [Non-functional targets](/02-requirements/non-functional)
   - Saturation metrics stay below `[Replace with capacity threshold]`

## Incident triage flow

When post-release metrics breach thresholds, decide within 5 minutes whether to roll back immediately:

1. Inspect structured error logs filtered by `level=error` and the new release version.
2. Determine whether the failure comes from a misconfigured variable in [Configuration](/04-reference/configuration), a failing downstream dependency, or an application regression.
3. If error thresholds are breached continuously or data integrity is at risk, roll back first and debug afterward.

## Rollback procedure

Because migrations follow backward-compatible rules, rolling back the runtime artifact is safe without destructive down-migrations.

1. Redeploy the previous known-good release artifact:
   - Rollback command: `[Replace with platform rollback command]`
2. Confirm all instances pass health checks and serve the previous version string.
3. Verify error rate and latency return to baseline over `[Replace with verification window]`.
4. Restore from the `pre-vX.Y.Z` snapshot only if a defect corrupted persisted data; restoring drops writes after the snapshot timestamp and requires incident commander approval.
5. Open a follow-up incident review within 24 hours documenting root cause, detection gap, and preventive test coverage.
