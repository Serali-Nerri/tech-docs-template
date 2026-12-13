---
title: "Deployment guide"
doc_type: how-to
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Deployment guide

Follow this procedure to deploy and upgrade {{PROJECT_NAME}} in staging or production environments.

## Production topology

Replace the placeholder topology below with the target deployment layout for {{PROJECT_NAME}}.

```mermaid
flowchart LR
    Ingress["Entry Point / Load Balancer"] --> App1["Core Service (Replica 1)"]
    Ingress --> App2["Core Service (Replica 2)"]
    App1 --> Store[("Primary Store")]
    App2 --> Store
    App1 --> Obs["Observability"]
    App2 --> Obs
```

## Infrastructure prerequisites

Confirm these resources exist before deploying:

- Target runtime or host platform: `[Replace with target platform, OS, or orchestrator]`
- Persistent storage or backing services: `[Replace with required infrastructure or state "None"]`
- Secret store populated with every required variable from [Configuration](/04-reference/configuration)
- Network and TLS boundaries configured per [Security and compliance](/03-architecture/security-and-compliance)

## Initial installation

1. Fetch the signed release artifact by immutable digest or pinned version.
   - Artifact reference: `[Replace with artifact pull or install command]`
2. Apply any required pre-start initialization or schema migration steps.
   - Migration command: `[Replace with pre-deploy command or state "Not applicable"]`
3. Deploy the runtime instances with readiness and liveness checks configured.
   - Rollout command: `[Replace with deployment command]`
4. Confirm all instances report healthy and match release version `{{VERSION}}`.

## Upgrade procedure

1. Review [Changelog](/05-delivery/changelog) for breaking changes, configuration updates, or migration notes.
2. Capture a pre-upgrade backup or snapshot if persistent state is present.
3. Apply backward-compatible migrations before rolling runtime instances.
4. Roll instances incrementally so traffic shifts only after readiness checks pass.
5. Monitor error rate, latency, and resource utilization against [Non-functional targets](/02-requirements/non-functional) during the post-deploy observation window.

## Post-deployment verification

Run release smoke checks against the deployed environment:

- Health check command: `[Replace with health verification command]`
- Functional smoke test: `[Replace with primary read or execution smoke check]`

Confirm every check exits with code `0`, matches [API contract](/04-reference/api-contract), and record sign-off in [Acceptance and QA](/05-delivery/acceptance-and-qa).
