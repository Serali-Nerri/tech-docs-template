---
title: "Configuration"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Configuration

{{PROJECT_NAME}} reads runtime configuration from environment variables at startup. Missing required variables or invalid formats abort process startup with a non-zero exit code before opening network listeners.

## Runtime environment variables

| Variable | Required | Default | Format | Description |
| --- | --- | --- | --- | --- |
| `APP_ENV` | No | `production` | `development`, `staging`, `production` | Controls log formatting and strict startup checks |
| `HOST` | No | `0.0.0.0` | IP address | Interface address for the HTTP server |
| `PORT` | No | `8080` | Integer (`1` to `65535`) | TCP port for HTTP traffic |
| `LOG_LEVEL` | No | `info` | `debug`, `info`, `warn`, `error` | Minimum structured log severity |
| `SHUTDOWN_TIMEOUT_MS` | No | `15000` | Positive integer | Maximum graceful drain time on `SIGTERM` |

## Database and queue variables

| Variable | Required | Default | Format | Description |
| --- | --- | --- | --- | --- |
| `DATABASE_URL` | Yes | None | PostgreSQL URI | Primary relational database connection string |
| `DB_POOL_MIN` | No | `2` | Positive integer | Minimum idle connections per instance |
| `DB_POOL_MAX` | No | `20` | Positive integer | Maximum open connections per instance |
| `DB_STATEMENT_TIMEOUT_MS` | No | `5000` | Positive integer | Per-query execution timeout |

## Security and authentication variables

| Variable | Required | Default | Format | Description |
| --- | --- | --- | --- | --- |
| `AUTH_JWT_ISSUER` | Yes | None | HTTPS URL | Expected `iss` claim in incoming JWTs |
| `AUTH_JWT_AUDIENCE` | Yes | None | String | Expected `aud` claim in incoming JWTs |
| `AUTH_JWKS_URL` | Yes | None | HTTPS URL | JWKS endpoint used to verify token signatures |
| `AUTH_JWKS_CACHE_TTL_S` | No | `300` | Positive integer | Cache lifetime in seconds for fetched JWKS keys |
| `RATE_LIMIT_RPM` | No | `600` | Positive integer | Sustained requests per minute per caller |

## Secret handling rules

- Inject secrets through your orchestrator secret store (Kubernetes Secrets, AWS Secrets Manager, or Vault). Never commit real `.env` files to Git.
- Rotate database credentials and signing keys without code changes by updating secret versions and performing a rolling restart.
- Set `DB_POOL_MAX` so `replicas * DB_POOL_MAX` stays below PostgreSQL `max_connections` with at least 20% headroom for migrations and administration.
