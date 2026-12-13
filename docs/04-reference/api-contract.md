---
title: "API contract"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# API contract

This page owns the HTTP conventions, request headers, pagination rules, error payloads, and OpenAPI 3.1 schema for {{PROJECT_NAME}}.

- OpenAPI specification download: [openapi.yaml](/openapi.yaml)
- Base path: `/v1`
- Media type: `application/json; charset=utf-8`

## Request headers and authentication

See [Security and compliance](/03-architecture/security-and-compliance) for authentication policy, credential verification, and authorization rules.

| Header | Required | Purpose |
| --- | --- | --- |
| `Authorization` | `[Replace with scope, such as Required on /v1/*]` | Carries caller credentials (`Bearer <token>` or scheme defined in security policy) |
| `X-Request-Id` | Optional | Client correlation ID echoed in responses and structured logs |
| `[Replace with custom header or remove row]` | Optional | `[Replace with retry, versioning, or scope header semantics]` |

## Pagination conventions

Collection endpoints (`GET /v1/resources`) use consistent pagination parameters.

| Query parameter | Type | Default | Constraints | Description |
| --- | --- | --- | --- | --- |
| `limit` | integer | `25` | `1` to `100` | Maximum records returned per page |
| `cursor` | string | omitted | Opaque token | Pass `nextCursor` from the previous response |
| `[Replace with filter parameter]` | `[Replace with type]` | `[Replace with default]` | `[Replace with allowed values]` | `[Replace with filter behavior]` |

Collection responses return `data` (array of resources) and `pagination` (`nextCursor` and `hasMore`). When `hasMore` is `false`, `nextCursor` is `null`.

## Error response schema

All `4xx` and `5xx` responses return an RFC 7807 problem-details payload.

```json
{
  "type": "https://errors.example.com/validation-error",
  "title": "Validation failed",
  "status": 422,
  "detail": "Field \"name\" must not be empty.",
  "instance": "/v1/resources",
  "requestId": "01945a2c-9d14-7b10-9c82-3e4f9a82b011"
}
```

| HTTP status | Meaning | Client action |
| --- | --- | --- |
| `400 Bad Request` | Malformed syntax or invalid query parameter | Fix request format before retrying |
| `401 Unauthorized` | Missing, invalid, or expired credentials | Refresh credentials and retry |
| `403 Forbidden` | Authenticated caller lacks required permission | Request required access scope |
| `404 Not Found` | Requested resource does not exist or is not visible | Verify resource identifier |
| `409 Conflict` | Conflicting state transition or duplicate key | Fetch latest resource state |
| `422 Unprocessable Content` | Valid syntax that fails validation rules | Inspect validation details |
| `429 Too Many Requests` | Rate limit exceeded | Back off per `Retry-After` header |
| `503 Service Unavailable` | Downstream dependency unavailable | Retry with exponential backoff |

## OpenAPI 3.1 specification

The specification below is embedded directly from `docs/public/openapi.yaml`, which is the single source of truth for schema validation and client generation.

<<< @/public/openapi.yaml
