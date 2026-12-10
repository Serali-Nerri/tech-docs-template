---
title: "API contract"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# API contract

This page specifies the HTTP conventions, authentication headers, pagination rules, error payloads, and OpenAPI 3.1 schema for {{PROJECT_NAME}}.

- OpenAPI specification download: [openapi.yaml](/openapi.yaml)
- Base path: `/v1`
- Media type: `application/json; charset=utf-8`

## Authentication headers

Every `/v1/*` request requires a valid bearer token:

```http
Authorization: Bearer <jwt-access-token>
X-Request-Id: 01945a2c-9d14-7b10-9c82-3e4f9a82b011
```

- `Authorization` is required on all `/v1/*` endpoints. Missing or expired tokens return HTTP `401 Unauthorized`.
- `X-Request-Id` is optional. When omitted, the server generates a UUID and echoes it in the response `X-Request-Id` header.
- `Idempotency-Key` is supported on `POST /v1/items` to guarantee safe client retries over unstable networks.

## Cursor pagination

Collection endpoints (`GET /v1/items`) use opaque cursor pagination instead of offset pagination.

| Query parameter | Type | Default | Constraints | Description |
| --- | --- | --- | --- | --- |
| `limit` | integer | `25` | `1` to `100` | Maximum items returned per page |
| `cursor` | string | omitted | Opaque base64url token | Pass `nextCursor` from the previous response |
| `status` | string | `active` | `draft`, `active`, `archived` | Filter items by lifecycle state |

Responses include `data` (array of items) and `pagination` (`nextCursor` and `hasMore`). When `hasMore` is `false`, `nextCursor` is `null`.

## Error response schema

All `4xx` and `5xx` responses use an RFC 7807 problem-details JSON structure so clients handle errors uniformly.

```json
{
  "type": "https://errors.example.com/validation-error",
  "title": "Validation failed",
  "status": 422,
  "detail": "Field \"name\" must be between 1 and 160 characters.",
  "instance": "/v1/items",
  "requestId": "01945a2c-9d14-7b10-9c82-3e4f9a82b011",
  "errors": [
    {
      "field": "name",
      "message": "must not be empty"
    }
  ]
}
```

| HTTP status | Meaning | Client action |
| --- | --- | --- |
| `400 Bad Request` | Malformed JSON or invalid query parameter | Fix request syntax before retrying |
| `401 Unauthorized` | Missing, invalid, or expired bearer token | Refresh credentials and retry |
| `403 Forbidden` | Authenticated caller lacks required role | Request elevated workspace role |
| `404 Not Found` | Resource does not exist in caller workspace | Verify identifier |
| `409 Conflict` | Conflicting state transition or duplicate key | Fetch latest resource state |
| `422 Unprocessable Content` | Valid JSON that fails domain validation | Inspect `errors[]` array |
| `429 Too Many Requests` | Rate limit exceeded | Back off per `Retry-After` header |
| `503 Service Unavailable` | Dependency unavailable | Retry with exponential backoff |

## OpenAPI 3.1 specification

The specification below is embedded directly from `docs/public/openapi.yaml`, which is the single source of truth for both client code generation and documentation.

<<< @/public/openapi.yaml
