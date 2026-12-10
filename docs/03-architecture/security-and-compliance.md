---
title: "Security and compliance"
doc_type: explanation
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Security and compliance

This document explains the trust boundaries, authentication model, data protection controls, and compliance posture for {{PROJECT_NAME}}.

## Trust boundaries

Every request crosses an explicit trust boundary before touching persistent data. Never trust headers injected outside the edge proxy or workspace identifiers supplied solely in a request body.

```mermaid
flowchart LR
    subgraph Untrusted["Public Network"]
        Client["External Client"]
    end
    subgraph Edge["DMZ / Edge Boundary"]
        Proxy["TLS + Rate Limiter"]
    end
    subgraph Internal["Private Service Network"]
        Api["API Service (JWT + RBAC)"]
        Db[("Encrypted PostgreSQL")]
    end

    Client -->|HTTPS TLS 1.3| Proxy
    Proxy -->|Validated Forwarded Headers| Api
    Api -->|Parameterized Queries| Db
```

## Authentication and authorization

- **Authentication.** Every `/v1/*` endpoint requires an `Authorization: Bearer <token>` header carrying a signed JWT issued by the configured OIDC provider. The `/health` endpoint is unauthenticated and returns no tenant data.
- **Token validation.** The API verifies signature (via cached JWKS), `iss`, `aud`, `exp`, and `nbf` claims before executing any route handler.
- **Workspace isolation.** Every database query scopes records by `workspace_id` derived from verified token claims, never from an unverified query parameter.
- **Role checks.** Write endpoints (`POST`, `PATCH`, `DELETE`) require the `operator` or `admin` role. Read-only tokens fail with HTTP `403 Forbidden`.

## Data classification and protection

| Data class | Examples | In transit | At rest | Logging policy |
| --- | --- | --- | --- | --- |
| Secret credentials | JWTs, database passwords, webhook signing keys | TLS 1.3 | Secret manager only | Never logged |
| Personal data | User email addresses, operator names | TLS 1.3 | AES-256 volume encryption | Redacted or hashed in logs |
| Domain records | Item metadata, status timestamps | TLS 1.3 | AES-256 volume encryption | IDs only in structured logs |
| Operational telemetry | Latency histograms, HTTP status counts | Internal TLS | Encrypted metric store | Retained per policy |

## Threat mitigations

| Threat | Control |
| --- | --- |
| Cross-tenant data access | Mandatory `workspace_id` predicate in every storage query and integration tests covering cross-tenant isolation. |
| Injection attacks | Parameterized SQL queries only and strict JSON schema validation at HTTP boundaries. |
| Credential leakage in logs | Centralized log serializer strips `Authorization`, `Cookie`, and `Set-Cookie` headers before output. |
| Dependency vulnerabilities | Automated dependency scanning in CI and pinned lockfiles (`package-lock.json`). |
| Brute-force or abusive traffic | Edge rate limiting per IP and per token subject with HTTP `429 Too Many Requests` responses. |

## Vulnerability disclosure and audit

- Report suspected security issues to `[Replace with security contact email or private advisory URL]`.
- Retain security-relevant audit events (credential creation, role changes, item deletion) for `[Replace with retention window, e.g. 365 days]`.
