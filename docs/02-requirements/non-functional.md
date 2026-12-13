---
title: "Non-functional targets"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Non-functional targets

This reference defines the measurable performance, availability, observability, and compatibility targets for {{PROJECT_NAME}}. Replace every placeholder with measured targets before release sign-off.

## Performance targets

| Metric | Workload | Target | Verification method |
| --- | --- | --- | --- |
| Read or query latency (`p95`) | `[Replace with read workload]` | `[Replace with latency target]` | `[Replace with benchmark or load test]` |
| Write or execution latency (`p95`) | `[Replace with write or compute workload]` | `[Replace with latency target]` | `[Replace with benchmark or load test]` |
| Sustained throughput | `[Replace with steady-state workload]` | `[Replace with throughput target]` | `[Replace with duration and tool]` |
| Startup time | `[Replace with cold-start scenario]` | `[Replace with startup limit]` | `[Replace with measurement method]` |

## Availability and recovery

| Metric | Target | Notes |
| --- | --- | --- |
| Availability | `[Replace with uptime target or "Not applicable"]` | `[Replace with maintenance window policy]` |
| Recovery point objective (RPO) | `[Replace with maximum data loss window]` | `[Replace with backup or replication method]` |
| Recovery time objective (RTO) | `[Replace with maximum restore time]` | `[Replace with recovery drill cadence]` |
| Backup retention | `[Replace with retention period]` | `[Replace with restore verification cadence]` |

## Security targets

- Transport and storage encryption standards: `[Replace with minimum protocol and cipher versions]`
- Credential and secret handling targets: `[Replace with rotation and redaction targets]`
- See [Security and compliance](/03-architecture/security-and-compliance) for trust boundaries, authentication, and threat mitigations.

## Observability requirements

- Structured logging: `[Replace with log format and required correlation fields]`
- Metrics export: `[Replace with metrics format and key golden signals]`
- Distributed tracing: `[Replace with trace propagation standard, or state "Not applicable"]`

## Compatibility matrix

| Surface | Supported versions | Notes |
| --- | --- | --- |
| Public interface | `[Replace with contract or version policy]` | `[Replace with deprecation window]` |
| Runtime environment | `[Replace with OS, architecture, or runtime versions]` | `[Replace with packaging constraint]` |
| Primary dependencies | `[Replace with supported external dependency versions]` | `[Replace with compatibility test policy]` |
| Supported clients | `[Replace with browser, CLI, or SDK versions]` | `[Replace with minimum constraints]` |
