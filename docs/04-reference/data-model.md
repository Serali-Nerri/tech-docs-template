---
title: "Data model"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Data model

This reference documents the persistent domain entities, relationships, indexes, and item lifecycle transitions for {{PROJECT_NAME}}.

## Entity relationship diagram

```mermaid
erDiagram
    WORKSPACES ||--o{ ITEMS : owns
    WORKSPACES ||--o{ AUDIT_EVENTS : records
    ITEMS ||--o{ AUDIT_EVENTS : references

    WORKSPACES {
        uuid id PK
        string slug UK
        string display_name
        timestamptz created_at
    }

    ITEMS {
        uuid id PK
        uuid workspace_id FK
        string name
        text description
        string status
        jsonb metadata
        timestamptz created_at
        timestamptz updated_at
    }

    AUDIT_EVENTS {
        uuid id PK
        uuid workspace_id FK
        uuid item_id FK
        string actor_id
        string action
        jsonb payload
        timestamptz occurred_at
    }
```

## Core tables

### `workspaces`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY` | Immutable workspace identifier (UUIDv7) |
| `slug` | `varchar(64)` | `NOT NULL, UNIQUE` | URL-safe identifier used in operator tooling |
| `display_name` | `varchar(120)` | `NOT NULL` | Human-readable workspace name |
| `created_at` | `timestamptz` | `NOT NULL, DEFAULT now()` | Creation timestamp in UTC |

### `items`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY` | Immutable item identifier (UUIDv7) |
| `workspace_id` | `uuid` | `NOT NULL, REFERENCES workspaces(id)` | Owning tenant workspace |
| `name` | `varchar(160)` | `NOT NULL` | Short item label |
| `description` | `text` | `NULL` | Optional plain-text notes |
| `status` | `varchar(24)` | `NOT NULL, DEFAULT 'active'` | Lifecycle state (`draft`, `active`, `archived`) |
| `metadata` | `jsonb` | `NOT NULL, DEFAULT '{}'` | Flat key-value string attributes |
| `created_at` | `timestamptz` | `NOT NULL, DEFAULT now()` | Creation timestamp in UTC |
| `updated_at` | `timestamptz` | `NOT NULL, DEFAULT now()` | Last modification timestamp in UTC |

### Key indexes

- `idx_items_workspace_created_id` on `items (workspace_id, created_at DESC, id DESC)` supports deterministic cursor pagination.
- `idx_items_workspace_status` on `items (workspace_id, status)` accelerates filtered workspace listings.
- `idx_audit_events_workspace_time` on `audit_events (workspace_id, occurred_at DESC)` supports compliance queries.

## Item state machine

Items move through explicit, validated transitions. Direct deletion performs an archive transition so audit references remain intact.

```mermaid
stateDiagram-v2
    [*] --> draft: Create as draft
    [*] --> active: Create active
    draft --> active: Publish item
    draft --> archived: Archive draft
    active --> archived: Archive or delete item
    archived --> active: Restore item
```

## Schema evolution rules

- Keep migrations backward compatible with the running application version so rollouts require no downtime.
- Add nullable columns first, backfill in batches, then enforce `NOT NULL` in a later release.
- Never drop or rename columns still read by live instances.
