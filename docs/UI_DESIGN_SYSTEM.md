# FocusOS — UI Design System

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


**Status:** Phase 3 implementation contract — exit gate verified in exact-head CI #51079631267 and merged through PR #95 (`24c8b1f0a15dfd80d059338811bfe74b323168bd`)  
**Owner:** Phase 3 — UI and design system  
**Depends on:** Phase 2 UX and information architecture  
**Scope:** Visual tokens, shared UI primitives, responsive behavior and the accessibility baseline. This document supplements the frozen Phase 2 UX specification; it does not change product flows or surface ownership.

## 1. Design principles

The visual system preserves FocusOS's established dark, warm-neutral identity. It is deliberately restrained: clear hierarchy, readable content, purposeful accent colour and consistent interaction feedback. It must not drift toward decorative dashboards, gratuitous gradients or excessive card containers.

The system has five requirements:

1. **Semantic tokens:** components consume roles such as surface, text, border, accent and danger rather than inventing local colours.
2. **Predictable rhythm:** spacing, density, control height, radius and typography come from shared tokens.
3. **Accessible by default:** focus, labels, status, contrast, keyboard behavior and reduced motion are built into primitives.
4. **Responsive by construction:** components fit narrow viewports and can be composed into desktop layouts without separate visual rules.
5. **Composable, not prescriptive:** primitives provide stable behavior and styling; feature owners retain control of domain-specific content and workflows.

## 2. Token reference

### 2.1 Colour roles

The default palette is the existing FocusOS identity, now expressed as CSS custom properties and consumed by Tailwind semantic colour utilities.

| Token family | Role | Default value |
|---|---|---|
| Ink 950 | Application canvas | `#0E1013` |
| Ink 900 | Raised surface / input background | `#14171C` |
| Ink 800 | Card and panel surface | `#1B1F26` |
| Ink 700 | Secondary surface / control background | `#242932` |
| Ink 600 | Border and divider | `#31373F` |
| Ink 500 | Strong border / muted icon | `#454C56` |
| Parchment 100 | Primary text | `#EDEAE2` |
| Parchment 200 | Secondary text | `#D9D4C7` |
| Parchment 300 | Supporting text | `#B7B0A0` |
| Brass 400–600 | Primary action and focus accent | `#D9B968` to `#A8823A` |
| Teal 400–600 | Positive / success state | `#69BEA6` to `#2E5F52` |
| Clay 400–600 | Destructive / warning state | `#E1917D` to `#96473A` |

Use colour by meaning, not decoration. Brass is the primary action/focus accent; teal is positive feedback; clay is warning/destructive feedback. The default Teal 400 and Clay 400 text accents are brightened slightly from the legacy palette so they retain at least 4.5:1 contrast on the Ink 700 surface; all semantic text tokens are intended to meet WCAG AA on the surfaces they are paired with. Never use colour as the only indicator of status.

The semantic Tailwind utilities (`bg-ink-*`, `text-parchment-*`, `border-ink-*`, and the brass/teal/clay families) resolve through CSS variables. Do not add new literal colour values to ordinary component styles. Inline colour is permitted only when it represents data supplied by a feature (for example a user-configured chart series) and has an accessible text equivalent.

### 2.2 High-contrast mode

The saved high-contrast preference is a system-wide presentation mode, not a border-only theme. The root `html.high-contrast` class replaces the semantic palette with a black canvas, near-black raised surfaces, white text and borders, and brighter accent/status colours. It also:

- Uses a visible white focus indicator with a dark separation ring.
- Makes links visibly underlined outside button/navigation affordances.
- Removes decorative card shadows in favor of clear borders.
- Strengthens warning and success outlines.
- Makes placeholder text readable.
- Preserves state meaning through labels, icons and text in addition to colour.

The mode must remain usable at browser zoom and with forced-colours settings. Future component work must use semantic tokens so the mode applies without per-feature theme forks. A component that introduces a fixed foreground/background pair must document and test its contrast in both modes.

### 2.3 Typography

- **Display/headings:** Source Serif 4, with Georgia and the browser serif stack as fallbacks.
- **Body/UI:** Inter, with system UI sans-serif fallbacks.
- **Base body size:** 16 CSS px.
- **Primary body copy:** 14–16 px with comfortable line-height.
- **Supporting text:** 12–14 px; do not use small text for essential instructions.
- **Metadata/eyebrows:** 11–12 px, with sufficient contrast and no reliance on uppercase alone.
- **Numeric data:** use tabular numerals where alignment or comparison matters.

Use semantic heading levels in document order. Do not select heading levels solely for their visual size.

### 2.4 Spacing and layout

Spacing follows a 4 px base scale. Tailwind exposes the named `focusos-*` spacing tokens for shared layouts.

| Token | Value |
|---|---:|
| 1 | 4 px |
| 2 | 8 px |
| 3 | 12 px |
| 4 | 16 px |
| 5 | 20 px |
| 6 | 24 px |
| 8 | 32 px |
| 10 | 40 px |
| 12 | 48 px |

Use consistent gaps within forms, cards and grouped controls. Avoid arbitrary one-off spacing where a token is suitable.

### 2.5 Shape and elevation

| Token | Value | Usage |
|---|---:|---|
| Control radius | 10 px | Buttons, fields and compact controls |
| Card radius | 14 px | Cards and standard content surfaces |
| Panel radius | 16 px | Dialogs and larger overlay panels |
| Pill radius | 9999 px | Badges and compact status chips |
| Card shadow | Inset highlight + restrained dark elevation | Standard card separation |
| Overlay shadow | Broad dark elevation | Dialog separation |

High-contrast mode replaces shadows with visible borders.

### 2.6 Motion

- Fast interaction feedback: 140 ms.
- Standard state transition: 200 ms.
- Deliberate panel/page transition: 280 ms.
- Standard easing: `cubic-bezier(0.2, 0, 0, 1)`.

Motion must explain a state change, not decorate a screen. Respect both the saved reduced-motion preference and `prefers-reduced-motion`. The reduced-motion path removes non-essential animation and smooth scrolling.

## 3. Density and target sizing

Density is a global presentation preference. It changes shared card padding, navigation row rhythm, form control sizing, table cell spacing and the new UI primitives without changing data or feature behavior.

| Dimension | Compact | Comfortable (default) | Spacious |
|---|---:|---:|---:|
| Control minimum height | 34 px | 40 px | 48 px |
| Navigation row minimum height | 36 px | 44 px | 52 px |
| Card padding | 12 px | 16 px | 24 px |
| Section gap | 16 px | 24 px | 32 px |
| Field gap | 6 px | 8 px | 12 px |

The large-target preference raises shared controls and navigation rows to at least 44 px. Checkbox, radio and range controls retain their native semantics and are not converted into oversized text fields.

Density must never hide content, reduce text size, truncate essential labels or remove focus indicators.

## 4. Responsive breakpoints

| Name | Minimum width | Intended layout |
|---|---:|---|
| Small | 640 px | Wider phone / compact tablet |
| Medium | 768 px | Tablet and narrow split layouts |
| Large | 1024 px | Desktop navigation and multi-column content |
| Extra large | 1280 px | Wide desktop content and editor layouts |

These are layout thresholds, not device assumptions. Content must remain usable between thresholds. Avoid horizontal page overflow; horizontally dense data tables may use a contained scroll region with semantic table markup. Dialogs must fit within the dynamic viewport and remain internally scrollable.

The fixed mobile bottom navigation and application drawer are implemented by Phase 4. This phase defines the component contract and responsive token baseline, not the shell.

## 5. Shared primitive inventory

The shared primitives are exported from `src/components/ui.jsx`. Feature owners should consume these instead of creating another button, field, card or feedback style.

| Primitive | Responsibility and contract |
|---|---|
| `Button` | Primary, secondary, ghost and danger actions; small/medium/large sizes; native disabled state and loading feedback |
| `IconButton` | Icon-only action with a required accessible label and native button semantics |
| `TextInput`, `SelectInput`, `TextArea` | Consistent field appearance, disabled state and invalid-state styling |
| `Field` | Label, required marker, hint and error association; links descriptive text to the child control |
| `Card` | Semantic section surface with shared radius, border, padding and elevation |
| `Badge` | Neutral, success, warning and danger status treatment |
| `Alert` | Persistent feedback; urgent destructive/error content uses alert semantics |
| `EmptyState` | Clear title, explanation and one primary next action supplied by the owning feature |
| `Spinner`, `Skeleton` | Loading feedback; do not use an empty state while data is unresolved |
| `Divider` | Neutral section separation |
| `NavigationRow` | Link or button row with active-state semantics and optional icon/badge |
| `MenuDisclosure` | Native disclosure-based lightweight menu surface; not a substitute for a complex application menu |
| `Dialog` | Native modal dialog with labelled title/description, Escape dismissal and caller-controlled open state |
| `Table`, `TableHead`, `TableBody`, `TableRow`, `TableHeaderCell`, `TableCell` | Semantic table structure inside a responsive overflow container |

Primitives must not own domain data, persistence, authorization, route policy or feature-specific validation. They accept content and callbacks from their owning feature. Use native HTML elements wherever possible.

### 5.1 Action states

Buttons must have visible hover/focus/active states, a native disabled state and a loading state that prevents duplicate submission. A success message is shown by the owning feature only after persistence confirms success. A failed action must preserve the user's valid draft and provide a retry path where supported.

Destructive actions use the danger variant and must be accompanied by clear scope and confirmation in the owning workflow. The primitive does not silently add or infer confirmation.

### 5.2 Form states

- Labels are visible and programmatically associated with controls.
- Required state is conveyed in text/semantics, not colour alone.
- Hints and validation errors are associated through `aria-describedby`.
- Invalid controls expose `aria-invalid` and a visible error.
- Disabled controls remain visibly disabled and cannot be submitted.
- Form-level errors use alert/status semantics appropriate to urgency.

### 5.3 Dialog and disclosure behavior

Use the native `dialog` element through the shared Dialog primitive. It opens modally, supports Escape dismissal, exposes labelled title/description relationships and keeps its content within the viewport. The caller owns the open state and must restore focus to the invoking control when the dialog closes if the surrounding workflow does not naturally do so.

Use `MenuDisclosure` only for simple disclosure content. Do not add `role="menu"` unless implementing the complete keyboard interaction model for an ARIA menu.

## 6. Icon and brand usage

- Use the existing `lucide-react` dependency for interface icons.
- Use a consistent 16 px, 18 px or 20 px icon size based on control scale.
- Keep stroke weight consistent (approximately 1.75–2 px).
- Decorative icons are hidden from assistive technology; icon-only controls require an accessible name.
- Do not use emoji as a substitute for interface icons.
- Preserve the FocusOS mark and established brand palette. The favicon uses the same orbital mark as the application Logo.
- `public/icons.svg` contains third-party brand/social marks; it is not the general UI icon catalogue.

## 7. Accessibility baseline

Target WCAG 2.2 AA.

- Use semantic landmarks, native controls and ordered heading levels.
- Every form control has a visible programmatic label.
- Every icon-only action has an accessible name.
- Keyboard focus is visible and not obscured by sticky UI.
- Controls and links have logical keyboard order; no essential action is hover-only.
- Dialogs support Escape and focus management.
- Status feedback is announced without repeatedly announcing live clock updates.
- Colour is not the sole carrier of state.
- Text and interactive component contrast must meet the WCAG 2.2 AA requirements in default and high-contrast modes.
- Support browser zoom and text scaling without clipped or overlapping controls.
- Respect reduced motion and forced-colours user settings.
- Data visualisations must provide a textual summary from their feature owner.

Shared primitives implement the baseline. Each route/feature owner remains responsible for verifying its complete workflow, data visualization alternatives, and focus restoration.

## 8. Component implementation boundaries

Phase 3 owns the shared visual tokens and primitives. It does not migrate every existing feature screen to the new component API. Later owner phases should adopt these primitives as they implement their assigned screens; they must not create competing design systems.

The following remain outside Phase 3:

- App shell, fixed navigation, drawer behavior, route layout and global error boundary — Phase 4.
- Authentication and onboarding form workflows — Phase 5.
- Settings preference editor ownership and draft persistence — Phase 4.
- Feature-specific forms, business rules, data visualization and persistence — their owner phases.
- Broad route-by-route accessibility regression and automated CI expansion — Phase 10.
- RTL layout implementation — Phase 4; the primitives must not hard-code left/right layout assumptions where avoidable.

## 9. Phase 3 exit criteria

Phase 3 is complete only when:

1. Semantic colour, typography, spacing, radius, elevation and motion tokens are documented and implemented.
2. Existing Tailwind semantic colour utilities consume CSS variables, allowing high-contrast palette switching.
3. Density affects shared cards, navigation, forms, tables and UI primitives; large-target sizing is defined.
4. Shared primitives cover the common action, form, feedback, navigation, dialog/disclosure and table patterns.
5. Default, disabled, loading, invalid, success/warning/error and focus states are represented where relevant.
6. Responsive breakpoints and narrow-viewport behavior are documented and implemented in shared primitives.
7. Reduced motion, forced-colours and visible focus behavior are implemented.
8. TimePicker preserves all valid HH:mm minute values and does not silently round or wrap minutes.
9. The brand mark, favicon and interface icon conventions are consistent.
10. Automated token tests verify WCAG AA contrast for the semantic text/status palette in default and high-contrast modes, plus density, scale, focus and motion contracts.
11. The implementation passes lint, unit/regression tests, production build and the applicable browser/CI verification.
12. Documentation and the ownership matrix identify the new Phase 3 files and the remaining later-phase adoption work.



## Current execution direction — 2026-12-30

Phases 0–3 and 5 remain accepted; Phase 4 remains parked (PRs #97/#99 are unmerged, not an active gate). Phase 6 database/backend is next, beginning with its source/caller/test preflight and owner decision AUD-061. Follow `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md`. The December 31 personal beta is a conditional, scoped milestone; it is not a waiver of phase, acceptance or production gates. The long-term product now includes optional guided life experiences (Phase 12), Awwab (Phase 13), and ownership/mobility extensions (Phase 14). Do not implement dependent phases concurrently, rebuild existing systems, or deploy without approval.


Phase 3 is accepted and merged with exact-head evidence recorded in CURRENT_VERIFICATION.md. Phase 4 remains parked by product-owner direction; Phase 5 is complete; Phase 6 is next. Remaining application-wide responsive/accessibility and shell adoption work is assigned to Phase 10. This document remains the visual/token contract, not proof that every screen has adopted or passed it.

## Motion and guided-media extension (planned Phase 12)

Interface motion inherits the existing token system, is short and functional, respects prefers-reduced-motion and never substitutes for labels or focus. For animated instructions, require user-initiated controlled playback, pause/replay, silent default, captions/text/static alternative, no strobing or essential motion-only meaning, bounded optimized assets and accessibility testing. Progress animations display actual verified values and do not manipulate users into engagement. Awwab's later UI uses existing accessible input, dialog, alert, preview, confirmation, error and undo primitives.
