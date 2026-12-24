# FocusOS — Product Direction & Current Alignment

**Updated:** 2026-12-13

**Purpose:** Durable user-facing behavior contract. A requirement listed here is not proof that the implementation or production deployment has been verified. Track observed implementation and test evidence in `PROJECT_STATUS.md` and `CURRENT_VERIFICATION.md`.



## Current execution direction — 2026-12-24

Phases 0–3 are complete and merged. Phase 4 is parked by explicit product-owner direction; it is not marked complete and is not a dependency gate. Phase 5 — Authentication and user identity is active. Follow docs/MASTER_DEVELOPMENT_ROADMAP.md and tasks.md. Do not restart completed phases, repeat planning or rebuild existing functionality. Update affected active Markdown documents with each implementation batch; retain historical evidence in docs/archive/ and CHANGELOG.md.

## Core product model
FocusOS is a configurable personal operating system. Dashboard, Pages, Calendar and Settings are the primary system surfaces. User-created Pages are first-class navigation items; Workspace is not a product concept. Dashboard customization belongs in Settings.

## Dashboard rules
The top area is reserved for the optional greeting prefix, time-based greeting, and live clock. These are not grid widgets. The grid must not contain standalone FocusOS branding. A 24-hour digital clock uses leading zeroes, for example `01:24:45`.

## Navigation rules
Fixed navigation: Dashboard, Pages, Calendar, Settings. User-created Pages may be promoted to primary navigation and appear as first-class siblings of the fixed areas.

## Page creation
Creation should be visual and simple: name, broad icon/symbol choices, optional color and optional description. Before saving, offer a collapsed-by-default optional feature checklist that lets the user choose capabilities and child-content support; selecting nothing creates a blank Page. The Pages surface is the sole Page Builder.

## Capability UX contract
### Tasks
Task name → deadline (defaults today) → user-selected priority → optional Repeat rule → optional reminder time (preferred-time metadata only; no notification is delivered) → optional estimate in minutes. Do not expose unexplained root-task/internal hierarchy concepts.

### Focus Sessions
Focus should provide configurable focus length, short break, long break, sessions-until-long-break, optional task/context, presets, pause/reset, and saved session history.

### Timer
Use the name **Timer**. Its purpose is to measure an activity and save elapsed time into Page history.

### Habits
Habit name → repeat pattern → optional reminder time (stored preference only; no notification is delivered) → check-ins and streak history.

### Goals & Metrics
Use only for measurable outcomes: goal name, target, unit, period, progress entries and completion percentage. Explain that target is the destination and unit says what is being measured.

### Measurements
Record a named value, unit and date; show history and change from the previous measurement.

### Workouts
Record exercise, sets, reps, load and duration, then surface useful session/volume history.

### Analytics
Keep Analytics as a useful summary of real Page activity. Do not duplicate source data.

### Remove/reconsider
Routines, generic Tracking and standalone Reminders are not primary built-in capabilities. Timetables remain a compatibility surface, not a primary navigation area; do not expand them as a separate product until the UX phase defines their distinct role and Calendar integration. Legacy specialist routes remain compatibility surfaces until their replacements and migrations are verified; preserve their data.

## Calendar
Calendar must visibly combine month navigation, today, scheduled events, open task deadlines, selected-day details, quick event creation/editing, Page context where relevant, and configured calendar/timezone preferences.

## Ownership and consolidation rules

- Pages is the sole Page Builder and owns Page creation, identity, hierarchy, fields, capabilities, Tool Views and navigation visibility.
- Settings owns global preferences, Dashboard configuration, data backup/restore and system-wide configuration. It must not duplicate Page editing.
- The Tools launcher is the canonical discovery surface for standalone Tools. Page-embedded Tool Views use the same records and Tool contracts.
- Legacy specialist routes may remain temporarily for compatibility, but they are not primary product surfaces unless a distinct user purpose is approved.
- Preserve legacy records and backup coverage until any replacement/migration is verified. Do not remove data as a shortcut for removing a screen.

## Design principle
FocusOS should feel simpler and more aligned than the earlier fixed productivity app while retaining the generic Page/capability architecture underneath. Do not add abstractions that do not solve a visible user problem.

## Alignment pass
Current work includes greeting/clock separation from the grid, leading-zero clock handling, capability language cleanup, explicit task priority and estimate, clearer Timer language, required habit reminder, visible Calendar day details, and repaired preference/settings source formatting.


## Approved Phase 0 product decisions (2026-12-21)

- **Nodes:** archive/restore only for the first release; no Node Trash or permanent deletion (D-015).
- **Task recurrence and reminders:** use Repeat for recurrence. Reminder times are metadata only until an actual delivery service is implemented and verified (D-016).
- **Nested Page navigation:** a visible child of a hidden parent remains discoverable at the nearest visible navigation level without changing its stored parent (D-017).
- **Legacy routes:** retain compatibility until replacements and migrations are verified; Timetables remain non-primary and are not expanded pending UX definition (D-018).
- **Timezone:** use device-detected timezone for new accounts, falling back to Asia/Kolkata only if unavailable; never overwrite an existing saved timezone (D-020).
- **Localization:** English is fully supported for the first release; other available languages must be visibly marked partial and fall back honestly (D-021).
- **Page surfaces:** prevent duplicate same-key capability and Tool View surfaces on one Page; Tool Views are the configurable record presentation (D-022).
- **Calendar:** Gregorian is the first-release primary month grid; secondary Hijri display remains available, and primary Hijri selection stays unavailable until a real Hijri grid is verified (D-023).


## Identity and Study/Work decisions

- Study/Work is a capability/surface over universal core Nodes. The legacy study namespace is compatibility data and must be migrated idempotently with IDs, hierarchy, fields, values, activity and references preserved (D-019).
- Password recovery is required for the first production release. Email verification is not mandatory for the initial single-owner product; password-reset UI must not disclose whether an email is registered (D-024).
