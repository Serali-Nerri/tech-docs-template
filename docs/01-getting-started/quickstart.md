---
title: "Quickstart"
doc_type: tutorial
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Quickstart

Follow this guide to run {{PROJECT_NAME}} locally, send your first authenticated API request, and verify the health endpoint.

## Prerequisites

Install these tools before you start:

- Git 2.40 or newer
- Runtime toolchain (`[Replace with Node.js 22+, Go 1.23+, or Python 3.12+]`)
- Container runtime (`Docker` or `Podman`) for local database dependencies
- `curl` for verifying HTTP responses

## 1. Clone the repository

Clone the source tree and move into the project directory.

```bash
git clone {{REPO_URL}}
cd [project-directory]
```

## 2. Configure local environment variables

Copy the example environment file and set required local secrets. See [Configuration](/04-reference/configuration) for every variable and default value.

```bash
cp .env.example .env
```

Edit `.env` and confirm these values exist:

```dotenv
APP_ENV=development
PORT=8080
DATABASE_URL=postgres://app:app@localhost:5432/app_dev
AUTH_JWT_ISSUER=http://localhost:8081
```

## 3. Start dependencies and apply migrations

Start the local database container and run schema migrations.

```bash
docker compose up -d postgres
[Replace with migration command, e.g. npm run db:migrate]
```

Expected output confirms that PostgreSQL accepts connections and all pending migrations applied with exit code `0`.

## 4. Start the application

Run the development server in the foreground.

```bash
[Replace with start command, e.g. npm run dev]
```

Expected output shows the HTTP listener bound to `http://localhost:8080`.

## 5. Verify the running service

Send a health check request from a second terminal.

```bash
curl -fsS http://localhost:8080/health
```

Expected response:

```json
{
  "status": "ok",
  "version": "1.0.0"
}
```

Create a sample item with a bearer token:

```bash
curl -fsS -X POST http://localhost:8080/v1/items \
  -H "Authorization: Bearer <local-dev-token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Sample record","description":"Created during quickstart verification"}'
```

Expected response returns HTTP `201 Created` with an `id`, `status` set to `active`, and an ISO-8601 `createdAt` timestamp.

## Next steps

- Review all HTTP endpoints in [API contract](/04-reference/api-contract).
- Inspect component boundaries in [System overview](/03-architecture/system-overview).
- Prepare a production rollout with [Deployment guide](/05-delivery/deployment-guide).
