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

## 10. Final-product visual contract — approved direction, planned adoption

This is the target design, not a claim that all current routes implement it. Adopt in the owning phases; V1 only fixes blocking usability or consistency defects within the accepted scope.

### Art direction: a calm personal instrument panel

Choose an editorial, warm, slightly tactile interface: real information hierarchy, typographic headings, disciplined alignment, compact but breathable lists, clear numbers and deliberately sparse accent. A day should look planned, not like a wall of equal-size cards. Use one dominant action per view, intentional whitespace, sentence-case labels and meaningful icons. Avoid generic AI hero gradients, glass backgrounds, decorative neon, random colored tiles, oversized dashboard cards, needless shadows, simulated data, stock chatbot imagery, excessive roundness, or whimsical emojis in navigation. Preserve the existing orbital mark; no unauthorized rebrand. Show genuine data and natural, precise copy such as "Start focus", "Add task", "Save routine", "Workout logged". Friendly and motivating does not mean infantilizing or manipulating.

### Exact semantic palette and pairing

| Role | Token | Hex | Use |
|---|---|---|---|
| Canvas | Ink 950 | #0E1013 | base |
| Inset surface | Ink 900 | #14171C | input, compact sections |
| Raised section | Ink 800 | #1B1F26 | panels |
| Secondary surface | Ink 700 | #242932 | selected controls |
| Divider | Ink 600 | #31373F | nonessential separator |
| Strong border | Ink 500 | #454C56 | outline when sufficient; strengthen when contrast requires |
| Text | Parchment 100 | #EDEAE2 | primary |
| Secondary | Parchment 200 | #D9D4C7 | supporting |
| Quiet text | Parchment 300 | #B7B0A0 | metadata |
| Accent light | Brass 400 | #D9B968 | focus, hover, links |
| Accent base | Brass 500 | #C9A24B | primary action fill |
| Accent dark | Brass 600 | #A8823A | decorative tone; test any text pair |
| Positive light/base/dark | Teal 400/500/600 | #69BEA6 / #3E7C6B / #2E5F52 | progress, positive |
| Warning/danger light/base/dark | Clay 400/500/600 | #E1917D / #B85C4A / #96473A | caution/destruction |

Use primary dark text on Brass 500 (approx. 7.94:1) / Brass 400 (10.06:1), Parchment 300 on Ink 700 (6.77:1), Teal 400 on Ink 700 (6.62:1). Normal text contrast at least 4.5:1, large text 3:1, essential graphical boundaries 3:1; verify calculated colors including alpha, hover and high contrast. The observed current danger hover white on Clay 400 is only ~2.46:1; planned correction: white on Clay 600 (~6.44:1) as default with Ink 950 on Clay 400 (~7.76:1) on hover, or a tested dark hover equivalent. This is a source-level design defect to verify and resolve in the owning phase, not a claim it has been fixed. Keep dark as default; a later light theme requires a full semantic token proposal and contrast tests, not an inverted stylesheet. Use accessible text/icons, not hue alone.

### Type and composition

Source Serif 4 (400/600/700) for editorial display headings only, Inter (400/500/600/700) for body, labels, numbers and controls. Use the installed CSS font declarations and fallback Georgia/system UI; licensed self-hosted/subset fonts may be evaluated later for privacy/performance. Target scale in CSS px (size/line-height): desktop H1 32/40, mobile H1 26/34; H2 24/32; H3 20/28; body 16/24; compact supporting 14/20; metadata 12/16; display metric 32/40 tabular. Essential instructions never below 14. Inter 600 buttons/labels, 400 body; align numerical columns and avoid oversized titles. Use heading semantics, not styling to define levels.

4 px grid: 4/8/12/16/20/24/32/40/48. Desktop content max ~1440 px, reading/editor column ~720 px; desktop sidebar target 240–264 px, main grid 12 columns with 24 px gaps, medium 8 and mobile 4 virtual columns with 16 px gaps. Target margins 16 px phone, 24 tablet, 32 desktop. One section can have rows without cards; use card only when grouping serves meaning. Standard radius control 10, card 14, overlay 16, tag pill; no arbitrary shapes. Mobile use 44 px minimum primary touch target (48 preferred for key actions) and keep target spacing. Existing density preferences remain; desktop compact controls are not an excuse to shrink mobile touch targets.

### Button component contract

The shared native Button in `src/components/ui.jsx` remains the starting implementation (variant, size, type, loading, disabled, leadingIcon, trailingIcon; reuse class names and existing API). The following is target adoption, not a second component library.

| Variant | Target normal | Hover / pressed | Semantics |
|---|---|---|---|
| Primary | Brass 500 fill, Ink 950 text, 10 px radius | Brass 400; pressed short opacity/surface feedback | One prominent next action |
| Secondary | Ink 700, Parchment 100, strong outline | Ink 600; pressed distinct surface | Alternative / cancel |
| Ghost | transparent, Parchment 100 | subtle Ink 600 surface; pressed stronger | Low-risk inline action |
| Danger | Clay 600, white, contrast verified | Clay 400 + Ink 950; pressed distinct | Confirm destructive operation with scope |
| Icon | Ink 700 or ghost; 18–20 px icon | Ink 600, focus outline | Required visible tooltip or adjacent label and accessible name |

Small 32 px desktop-only where appropriate, medium current 40 px desktop, large 48 px; phone touch minimum 44 px; inline padding 10/12/18 px target by size, 8 px icon gap; font 13/14/16 px weight 600. Use native button not clickable div; default type button, explicit submit for form. All variants require keyboard/focus (2 px visible accent outline, ~3 px offset, test not clipped), hover, pressed, disabled (native disabled, clear reason if needed), loading (spinner 16 px, accessible busy state, same width, blocked re-submit), failed (owning form displays actionable error), confirmed success (status feedback only after save). Wrap long labels or expand instead of truncating essential text; logical start/end in RTL. Avoid ambiguous text such as "Go"; destructive button label says what is lost, user gets scope/confirmation and undo only if supported. Navigation links remain links, not button-in-link nesting.

### Component inventory and interaction contract

| Component / pattern | Layout and states | Interaction and accessibility |
|---|---|---|
| Field/Input/Select/TextArea | Ink 900, semantic border, visible 14 px label; hint, optional/required, error, read-only, disabled; multiline min 96 px | native inputs, correct input type, label/description association, preserve draft on failure, validate on submit/blur where useful |
| Checkbox/radio/switch | compact visual control + at least 44 px clickable label on touch, selected/indeterminate where appropriate | checkbox for multi-select, radio for exclusive values, switch for immediate settings with visible meaning, keyboard/checked semantics |
| Tabs/segmented control | quiet background, active accent underline/pill, horizontal overflow contained | correct tab/tabpanel keyboard model if tabs; otherwise native buttons; no hidden current state |
| Select/menu/search | field with clear button, matching list, empty state, loading/error | native select for simple lists; keyboard navigation and focus-return for custom popovers; search clear labelled, no auto-executed action |
| Nav row/breadcrumb | 44 px default row, label + icon, current marker; logical breadcrumb | route link aria-current, drawer Escape/focus, avoid nested controls |
| Card/list row | Ink 800 surface or neutral rows, 16 px padding; title, main value, supporting details, action | use real section/heading; avoid entire card click if nested controls; use unique labels |
| Badge/status | 12–14 px text, neutral or teal/clay role, icon when meaningful | meaning in text not color, not actionable unless real button |
| Routine/task row | check control, title, time or cadence, optional detail/overflow; checked, skipped, overdue, pending, error | preserve completion history, no shame; confirm optimistic writes, undo when supported |
| Calendar/event | day label, real event start/end, selected/today state distinct, event detail sheet | keyboard navigable date controls; timezone visible when relevant, no drag-only scheduling, conflict feedback |
| Progress/chart | exact value + unit + range, labeled axis/legend, current vs goal | text summary/table, no misleading axis, accessible series names; animate verified value only |
| Timer | stable tabular digits, time, clear start/pause/end, session context | no rapid live announcements; visible paused/active state, explicit save result; no promise of background accuracy until verified |
| Dialog/sheet | 16 px radius, title, concise summary, primary and cancel, mobile content scroll | native dialog, focus trapping and restoration, Escape, safe dismiss/draft protection and destructive confirmation |
| Toast/alert | short status + detail/retry, persistent for blocking problems | polite status for success; alert only urgent; no essential information disappears |
| Skeleton/empty/error/offline | reserve layout during loading; meaningful empty message and next action; failed with retry and last-known context | no fake success, duplicate writes, stale-as-fresh or inaccessible spinner; distinguish offline vs syncing |
| Table | readable headers, tabular digits, row actions, contained horizontal scroll | semantic table, keyboard accessible sort if supported, compact phone alternative with same facts |
| Guided exercise media | poster, play/pause/replay, elapsed/total, movement cue, reps/time/alternatives | optional user-start media, captions/text/static sequence, stop/skip; no autoplay or pressure |
| Awwab panel | explicit context scope, suggestion card with change preview, confirm/cancel, pending/error and history | no ambient personal-data sharing, no auto-execution, clear AI limitations, show proposed changes before approval |

### Motion rules

Use 140 ms feedback, 200 ms change, 280 ms panel transition; easing cubic-bezier(.2,0,0,1). Animate transform/opacity sparingly; no perpetual decorative motion, parallax, aggressive bouncing, progress that fabricates outcomes, or layout jumps. Under reduced motion use immediate state changes, static alternatives and no smooth scrolling; instructional playback remains explicitly optional. Charts and completion feedback should celebrate factual progress with subtle local transitions, not gambling-like rewards or streak punishment. The guided exercise/yoga sequence uses purposeful teaching animation, not this UI timing scale; see its spec.

### Quality review

Test at 360, 390, 768, 1024, 1440 CSS px and 200% zoom; keyboard-only sign-in, create, edit, save, cancel, complete, date selection, modal and touch equivalents. Validate high contrast, reduced motion, long labels, RTL readiness, focus return, disabled/pending/retry, screen reader labels, loading/empty/error. Compare actual screenshots with agreed type, palette, alignment and component hierarchy; human reviewer must reject generic template artifacts and verify copy/real content. Use shared primitive tests for every variant/state, plus route-level Playwright cases and visual captures. No giant component rewrite for tomorrow; address only critical consistency/access failures within the active scope. Future component coverage belongs in owning phases and Phase 10 review.
