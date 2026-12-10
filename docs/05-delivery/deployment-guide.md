---
title: "Deployment guide"
doc_type: how-to
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Deployment guide

Follow this procedure to deploy and upgrade {{PROJECT_NAME}} in a staging or production environment.

## Production topology

Run at least two stateless application replicas behind a TLS-terminating load balancer backed by managed PostgreSQL with automated backups.

```mermaid
flowchart TD
    Dns["DNS / CDN"] --> Lb["Load Balancer (TLS 1.3)"]
    Lb --> App1["App Replica 1"]
    Lb --> App2["App Replica 2"]
    App1 --> PgPrimary[("PostgreSQL Primary")]
    App2 --> PgPrimary
    PgPrimary -.->|Streaming Replication| PgStandby[("PostgreSQL Standby")]
    App1 --> Metrics["Metrics & Log Collector"]
    App2 --> Metrics
```

## Infrastructure prerequisites

Confirm these resources exist before deploying:

- Container runtime or orchestrator (Kubernetes 1.29+, ECS, or Docker Compose host)
- Managed PostgreSQL 16 database reachable over a private network
- Secret store populated with every required variable from [Configuration](/04-reference/configuration)
- TLS certificate configured on the ingress load balancer

## Initial installation

1. Pull the signed release container image by immutable digest rather than a floating tag.

   ```bash
   docker pull [registry.example.com/org/project]@sha256:[replace-with-digest]
   ```

2. Run database migrations as a one-shot job before starting traffic-serving replicas.

   ```bash
   docker run --rm --env-file /run/secrets/app.env \
     [registry.example.com/org/project]@sha256:[replace-with-digest] \
     [replace-with-migrate-command]
   ```

3. Deploy the application replicas with readiness and liveness probes pointing to `GET /health` on port `8080`.
4. Confirm both replicas pass readiness checks and serve HTTP `200` on `/health`.

## Zero-downtime upgrades

1. Review [Changelog](/05-delivery/changelog) for configuration changes or migration notes.
2. Take an on-demand database snapshot before applying schema migrations.
3. Run the forward migration job against PostgreSQL.
4. Roll replicas one at a time (`maxUnavailable: 0`, `maxSurge: 1`) so live traffic shifts only after the new replica passes `/health`.
5. Monitor HTTP `5xx` rate, `p95` latency, and database connection count for 15 minutes after the rollout completes.

## Post-deployment verification

Run these smoke checks against the production hostname:

```bash
curl -fsS https://api.example.com/health
curl -fsS -H "Authorization: Bearer $SMOKE_TOKEN" "https://api.example.com/v1/items?limit=1"
```

Confirm both commands exit `0` and return valid JSON matching [API contract](/04-reference/api-contract).
