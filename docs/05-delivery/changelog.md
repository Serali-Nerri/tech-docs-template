---
title: "Changelog"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Changelog

All notable changes to {{PROJECT_NAME}} are documented on this page. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

### Added

- `[Describe newly added user-facing capability.]`

### Changed

- `[Describe behavior or configuration change.]`

### Fixed

- `[Describe resolved defect with issue reference.]`

## 1.0.0 (2026-12-10)

### Added

- Initial HTTP API under `/v1/items` and `/health` documented in [API contract](/04-reference/api-contract).
- PostgreSQL persistence schema and item lifecycle states documented in [Data model](/04-reference/data-model).
- Production rollout and smoke-check instructions in [Deployment guide](/05-delivery/deployment-guide).

### Security

- Enforced Bearer JWT authentication and workspace-scoped database queries across all `/v1/*` routes.
