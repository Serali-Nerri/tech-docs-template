---
title: "Product scope"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Product scope

This document defines the user roles, supported capabilities, explicit exclusions, and acceptance criteria for {{PROJECT_NAME}}.

## User roles

| Role | Primary tasks | Access scope |
| --- | --- | --- |
| Workspace admin | Manage workspace settings, issue API credentials, review audit logs | Full read and write within assigned workspace |
| Operator | Create, update, archive, and search domain items | Standard read and write on items |
| Read-only auditor | Query items and export compliance reports | Read-only access across workspace endpoints |
| External integrator | Call HTTP endpoints via bearer token and consume webhooks | Scoped by token permissions |

## In-scope capabilities

| ID | Capability | Description | Acceptance criteria |
| --- | --- | --- | --- |
| `REQ-01` | Item lifecycle management | Create, inspect, update, and archive items through `/v1/items`. | Requests validate payload schemas, enforce workspace isolation, and return deterministic status codes. |
| `REQ-02` | Cursor-based listing | List items with stable ordering and opaque cursor pagination. | Large collections paginate without skipped or duplicated items across pages. |
| `REQ-03` | Health and readiness probes | Expose `/health` for container orchestration and load balancers. | Returns HTTP `200` when the service is ready and HTTP `503` when database connectivity fails. |
| `REQ-04` | Configuration via environment | Configure runtime ports, database URLs, and auth settings without rebuilding images. | Invalid required configuration halts startup with a clear error message. |

## Out of scope

The following items are outside the current contract for {{PROJECT_NAME}}:

- Multi-region active-active write replication
- Custom billing or invoicing workflows
- Unauthenticated public write access

## Core user scenarios

### Scenario 1: Create and verify an item

1. An authenticated operator submits a `POST /v1/items` request with a valid payload.
2. The service validates input fields, persists the item in PostgreSQL, and returns HTTP `201 Created`.
3. A subsequent `GET /v1/items/{id}` returns the exact persisted fields and current `status`.

### Scenario 2: Archive a retired item

1. An operator sends `PATCH /v1/items/{id}` with `{"status": "archived"}` or calls `DELETE /v1/items/{id}`.
2. The service transitions the item to `archived` and records `updatedAt`.
3. Default list queries exclude archived items unless the caller specifies `status=archived`.

## Related specifications

- Operational targets live in [Non-functional targets](/02-requirements/non-functional).
- Endpoint schemas live in [API contract](/04-reference/api-contract).
