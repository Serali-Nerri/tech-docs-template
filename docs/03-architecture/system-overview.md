---
title: "System overview"
doc_type: explanation
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# System overview

This document explains the runtime architecture, module boundaries, request flow, and technology choices for {{PROJECT_NAME}}.

## High-level topology

Clients communicate with {{PROJECT_NAME}} over HTTPS through an edge reverse proxy. The stateless API service validates requests, enforces workspace authorization, and stores durable state in PostgreSQL. Background workers process asynchronous tasks from a durable queue so client requests do not block on external I/O.

```mermaid
flowchart TD
    Client["Web / API Client"] -->|HTTPS| Ingress["Edge Proxy / TLS Termination"]
    Ingress --> Api["API Service"]
    Api -->|Verify Token| Idp["Identity Provider (OIDC / JWKS)"]
    Api -->|Read / Write| Db[("PostgreSQL")]
    Api -->|Enqueue Job| Queue["Job Queue"]
    Worker["Background Worker"] -->|Consume Job| Queue
    Worker -->|Update State| Db
    Api -->|Logs / Metrics| Obs["Observability Stack"]
    Worker -->|Logs / Metrics| Obs
```

## Module boundaries

Each component owns one clear responsibility so teams can modify internals without breaking sibling modules.

| Module | Responsibility | Does not own |
| --- | --- | --- |
| HTTP transport layer | Routing, schema validation, auth extraction, error serialization | Direct SQL queries or domain state rules |
| Domain service layer | Business invariants, state transitions, authorization checks | HTTP status codes or wire formatting |
| Storage repository | SQL queries, transactions, cursor pagination encoding | Token validation or external webhook delivery |
| Background worker | Retryable async processing and outbound notifications | Synchronous client request handling |

## Request lifecycle

The sequence below shows how a `POST /v1/items` call moves through authentication, domain validation, and persistence.

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API Service
    participant I as Identity Provider
    participant D as PostgreSQL

    C->>A: POST /v1/items (Bearer token, JSON body)
    A->>I: Validate JWT signature (cached JWKS)
    I-->>A: Claims (sub, workspaceId, roles)
    A->>A: Validate payload schema and permissions
    A->>D: INSERT INTO items (...) RETURNING *
    D-->>A: Persisted item row
    A-->>C: 201 Created (Item JSON)
```

## Technology stack

Record each chosen dependency alongside the concrete reason it exists.

| Layer | Technology | Rationale |
| --- | --- | --- |
| Runtime | `[Replace with Node.js / Go / Python]` | Matches existing team skills and container base image policies. |
| Primary database | PostgreSQL 16 | Strong ACID guarantees, JSONB support, and mature operational tooling. |
| API contract | OpenAPI 3.1 (`openapi.yaml`) | Single source for client generation, validation, and documentation. |
| Documentation | VitePress + Mermaid | Fast static builds with dual-audience filtering from one repository. |

## Key architectural constraints

- **Stateless application instances.** Store no session state on local disk so instances scale horizontally behind any load balancer.
- **Database as source of truth.** Never treat caches as authoritative state; every write commits to PostgreSQL before acknowledging the client.
- **Explicit API versioning.** Additive fields stay under `/v1/`; incompatible payload or path changes ship under `/v2/`.
