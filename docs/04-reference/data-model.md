---
title: "Data model"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Data model

This reference owns the persistent entities, relationships, indexes, and lifecycle transitions for {{PROJECT_NAME}}.

## Entity relationship diagram

Replace the placeholder entities and attributes below with the real persistence schema for {{PROJECT_NAME}}.

```mermaid
erDiagram
    PRIMARY_ENTITY ||--o{ RELATED_ENTITY : contains
    PRIMARY_ENTITY ||--o{ AUDIT_RECORD : logs

    PRIMARY_ENTITY {
        string id PK
        string name
        string status
        timestamp created_at
        timestamp updated_at
    }

    RELATED_ENTITY {
        string id PK
        string primary_entity_id FK
        string label
        timestamp created_at
    }

    AUDIT_RECORD {
        string id PK
        string primary_entity_id FK
        string actor
        string action
        timestamp occurred_at
    }
```

## Core entities

### Primary Entity

| Field | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `[Replace with ID type]` | `PRIMARY KEY` | Immutable entity identifier |
| `name` | `[Replace with string type]` | `NOT NULL` | `[Replace with domain name description]` |
| `status` | `[Replace with enum or string type]` | `NOT NULL` | Lifecycle state defined below |
| `[Replace with domain field]` | `[Replace with field type]` | `[Replace with constraints]` | `[Replace with field purpose]` |
| `created_at` | `[Replace with timestamp type]` | `NOT NULL` | Creation timestamp in UTC |
| `updated_at` | `[Replace with timestamp type]` | `NOT NULL` | Last modification timestamp in UTC |

### Related Entity

| Field | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `[Replace with ID type]` | `PRIMARY KEY` | Immutable record identifier |
| `primary_entity_id` | `[Replace with ID type]` | `NOT NULL, FOREIGN KEY` | Reference to owning Primary Entity |
| `[Replace with domain field]` | `[Replace with field type]` | `[Replace with constraints]` | `[Replace with field purpose]` |
| `created_at` | `[Replace with timestamp type]` | `NOT NULL` | Creation timestamp in UTC |

## Indexes and query patterns

- `[Replace with primary lookup or list index and the query pattern it serves]`
- `[Replace with secondary filter or uniqueness constraint]`

## Entity lifecycle state machine

Document allowed state transitions and which operations trigger them.

```mermaid
stateDiagram-v2
    [*] --> draft: Create draft
    [*] --> active: Create active
    draft --> active: Activate
    draft --> archived: Archive
    active --> archived: Archive
    archived --> active: Restore
```

## Schema evolution rules

- Keep storage migrations backward compatible with running instances so upgrades require no downtime.
- Add optional fields first, backfill existing records, and enforce required constraints in a follow-up release.
- Never drop or rename fields still read by active versions.
- See [System overview](/03-architecture/system-overview) for storage boundaries and [Configuration](/04-reference/configuration) for connection settings.
