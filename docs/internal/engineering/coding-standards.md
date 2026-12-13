---
title: "Coding standards"
doc_type: reference
audience: internal
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# Coding standards

This reference defines repository layout, code style, commit formatting, and pull request expectations for {{PROJECT_NAME}}.

## Repository layout

Keep source code, tests, scripts, and documentation separated by responsibility:

```text
.
├── src/        # Application or library source code grouped by domain module
├── tests/      # Unit, integration, contract, and end-to-end test suites
├── scripts/    # Automation, verification, and release scripts
└── docs/       # VitePress documentation (public + internal)
```

## Module and boundary rules

- Validate untrusted input (network payloads, CLI flags, environment variables, external files) at the entry boundary and pass typed domain objects inward.
- Keep core domain logic in pure modules independent of transport frameworks or storage drivers.
- Avoid hidden global mutable state; pass dependencies explicitly through constructors or module factories.
- Delete dead code and unused compatibility shims rather than commenting them out.

## Formatting and comments

- Enforce formatting and linting in CI (`[Replace with exact formatter and linter commands]`). Do not debate formatting in code reviews.
- Write self-explanatory names and keep comments restricted to non-obvious constraints or external bugs the code cannot express.

## Commit messages

Use Conventional Commits so release notes and git history stay scannable:

```text
<type>(<scope>): <imperative summary>
```

Allowed types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`, `revert`.

Examples:

- `feat(core): add deterministic pagination to query helper`
- `fix(config): fail startup on invalid timeout value`
- `docs(reference): document new runtime environment variable`

## Pull request expectations

1. Keep each pull request focused on one logical change.
2. Link the motivating issue, RFC, or ADR from [ADR index](/internal/adr/) or [RFC index](/internal/rfc/) when changing architecture or public contracts.
3. Update matching documentation in the same pull request whenever public interfaces, configuration variables, or rollout steps change.
4. Confirm CI checks (`npm run check` and required suites in [Testing strategy](/internal/engineering/testing-strategy)) pass before requesting review.
