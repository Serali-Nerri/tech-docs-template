---
title: "UI design system"
doc_type: reference
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"
---

# UI design system

This specification defines the design tokens, layout breakpoints, interaction states, and accessibility baseline for {{PROJECT_NAME}} web interfaces. Omit or archive this page if {{PROJECT_NAME}} exposes only headless APIs or CLI tools.

## Design tokens

Define semantic tokens once so light and dark themes stay consistent without hardcoded hex values inside components.

### Color palette

| Semantic token | Light value | Dark value | Usage |
| --- | --- | --- | --- |
| `--color-bg-canvas` | `#ffffff` | `#0f172a` | Primary page background |
| `--color-bg-surface` | `#f8fafc` | `#1e293b` | Cards, panels, and table headers |
| `--color-border-default` | `#e2e8f0` | `#334155` | Hairline dividers and input borders |
| `--color-text-primary` | `#0f172a` | `#f8fafc` | Headings and primary body copy |
| `--color-text-muted` | `#475569` | `#94a3b8` | Secondary labels and timestamps |
| `--color-brand-primary` | `#2563eb` | `#60a5fa` | Primary actions and focus rings |
| `--color-status-success` | `#15803d` | `#4ade80` | Active or verified badges |
| `--color-status-warning` | `#b45309` | `#fbbf24` | Degraded or pending states |
| `--color-status-danger` | `#b91c1c` | `#f87171` | Destructive actions and errors |

### Typography and spacing

| Token | Value | Usage |
| --- | --- | --- |
| `--font-sans` | `Inter, system-ui, -apple-system, sans-serif` | Application UI text |
| `--font-mono` | `JetBrains Mono, ui-monospace, monospace` | IDs, keys, JSON payloads, CLI snippets |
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

Every data-driven screen must specify and implement all five states below before QA sign-off:

| State | Visual behavior | Required controls |
| --- | --- | --- |
| Loading | Skeleton rows matching final layout geometry | Disable duplicate submit triggers |
| Empty | Short explanation of what appears here once populated | One primary action button to create the first record |
| Populated | Table or card list with deterministic sort order | Filter controls and cursor pagination |
| Inline error | Non-blocking alert banner using `--color-status-danger` | Human-readable message, `requestId`, and retry button |
| Permission denied | Clear explanation of missing role | Link back to safe workspace home |

## Accessibility baseline

Every shipped view conforms to WCAG 2.1 Level AA:

- Text contrast meets at least `4.5:1` for normal text and `3:1` for large text and UI controls.
- Every interactive control is reachable via `Tab`, activates via `Enter` or `Space`, and renders a visible `:focus-visible` ring.
- Status badges pair color with text labels so meaning never depends on hue alone.
- Form fields link explicit `<label>` elements and announce validation errors via `aria-describedby` and `aria-live="polite"`.
