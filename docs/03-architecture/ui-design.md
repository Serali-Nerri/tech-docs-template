---
title: "UI design system"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# UI design system

This specification defines the design tokens, layout breakpoints, required view states, and accessibility baseline for {{PROJECT_NAME}} user interfaces.

## Design tokens

Define semantic tokens once so light and dark themes stay consistent without hardcoded color values in components. Replace default values below with project brand tokens.

### Color palette

| Semantic token | Light value | Dark value | Usage |
| --- | --- | --- | --- |
| `--color-bg-canvas` | `#ffffff` | `#0f172a` | Primary page background |
| `--color-bg-surface` | `#f8fafc` | `#1e293b` | Cards, panels, and table headers |
| `--color-border-default` | `#e2e8f0` | `#334155` | Hairline dividers and input borders |
| `--color-text-primary` | `#0f172a` | `#f8fafc` | Headings and primary body copy |
| `--color-text-muted` | `#475569` | `#94a3b8` | Secondary labels and timestamps |
| `--color-brand-primary` | `[Replace with light brand hex]` | `[Replace with dark brand hex]` | Primary actions and focus rings |
| `--color-status-success` | `#15803d` | `#4ade80` | Active or verified states |
| `--color-status-warning` | `#b45309` | `#fbbf24` | Degraded or pending states |
| `--color-status-danger` | `#b91c1c` | `#f87171` | Destructive actions and errors |

### Typography and spacing

| Token | Value | Usage |
| --- | --- | --- |
| `--font-sans` | `[Replace with sans-serif font stack]` | Application UI text |
| `--font-mono` | `[Replace with monospace font stack]` | Identifiers, code, and structured output |
| `--space-unit` | `4px` | Base grid unit (`4`, `8`, `12`, `16`, `24`, `32`, `48`) |
| `--radius-md` | `6px` | Inputs, buttons, and small containers |
| `--radius-lg` | `10px` | Modals and content cards |

## Responsive breakpoints

| Breakpoint | Viewport width | Navigation layout | Grid columns |
| --- | --- | --- | --- |
| `sm` | `360px` to `639px` | Collapsible drawer | 4 columns, `16px` gutter |
| `md` | `640px` to `1023px` | Collapsible sidebar | 8 columns, `20px` gutter |
| `lg` | `1024px` to `1279px` | Persistent sidebar | 12 columns, `24px` gutter |
| `xl` | `1280px` and above | Persistent sidebar with max content width `1200px` | 12 columns, `24px` gutter |

## Required view states

Specify and implement every applicable view state below before QA sign-off:

| State | Visual behavior | Required controls |
| --- | --- | --- |
| Loading | Skeleton matching final layout geometry | Disable duplicate submit triggers |
| Empty | Short explanation of what appears once populated | One primary action to create the first record |
| Populated | Table or card list with deterministic sort order | Filter and pagination controls |
| Inline error | Non-blocking alert banner using `--color-status-danger` | Human-readable message, correlation ID, and retry control |
| Permission denied | Clear explanation of missing access | Link back to a safe fallback route |

## Accessibility baseline

Every shipped view conforms to WCAG 2.1 Level AA:

- Maintain at least `4.5:1` contrast for normal text and `3:1` for large text and UI controls.
- Make every interactive control reachable via `Tab`, activatable via `Enter` or `Space`, and visibly outlined with `:focus-visible`.
- Pair status colors with explicit text labels so meaning never relies on color alone.
- Link every form input to a `<label>` and announce validation errors via `aria-describedby` and `aria-live="polite"`.

## Related specifications

- Runtime component boundaries live in [System overview](/03-architecture/system-overview).
- Browser and client compatibility targets live in [Non-functional targets](/02-requirements/non-functional).
