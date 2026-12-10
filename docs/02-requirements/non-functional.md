---
title: "Non-functional targets"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Non-functional targets

This reference defines the measurable performance, availability, security, and compatibility targets for {{PROJECT_NAME}}. Replace bracketed placeholders with tested numbers before external sign-off.

## Performance targets

| Metric | Workload | Target | Verification method |
| --- | --- | --- | --- |
| API read latency (`p95`) | `GET /v1/items` with 50 rows per page | `<= 120 ms` | Automated load test in staging |
| API write latency (`p95`) | `POST /v1/items` under steady load | `<= 250 ms` | Automated load test in staging |
| Sustained throughput | Mixed 80% read / 20% write traffic | `>= [200] req/s` per instance | Load generator run for 15 minutes |
| Cold startup time | Container start to `/health` HTTP `200` | `<= 5 s` | Container readiness probe measurement |

## Availability and recovery

| Metric | Target | Notes |
| --- | --- | --- |
| Service availability | `99.9%` monthly | Excludes scheduled maintenance windows announced 72 hours ahead. |
| Recovery point objective (RPO) | `<= 5 minutes` | Continuous WAL archiving to encrypted object storage. |
| Recovery time objective (RTO) | `<= 30 minutes` | Automated container redeployment and database restore drill. |
| Backup retention | `30 days` daily snapshots | Verified monthly by restoring to an isolated test database. |

## Security and data handling

- Encrypt all client and service-to-service traffic with TLS 1.3 (minimum TLS 1.2).
- Encrypt persisted database volumes and backups at rest with AES-256.
- Validate bearer JWT signatures, issuer, audience, and expiration on every `/v1/*` request.
- Redact tokens, passwords, and personal identifiers before emitting application logs.

See [Security and compliance](/03-architecture/security-and-compliance) for threat boundaries and access controls.

## Observability requirements

- Emit structured JSON logs to `stdout` with `timestamp`, `level`, `requestId`, `method`, `path`, `status`, and `durationMs`.
- Expose Prometheus-compatible metrics on an internal port or `/metrics` endpoint protected from public ingress.
- Propagate W3C `traceparent` headers across inbound and outbound HTTP calls.

## Compatibility matrix

| Surface | Supported versions | Notes |
| --- | --- | --- |
| HTTP API | OpenAPI `3.1.0`, JSON over HTTPS | Breaking changes require a new path prefix (`/v2/`). |
| Browsers (UI) | Latest two versions of Chrome, Firefox, Safari, Edge | Minimum viewport width `360px`. |
| Database | PostgreSQL `16.x` | Tested against official container image. |
| Deployment runtime | Linux `amd64` and `arm64` containers | Rootless non-root container user required. |
