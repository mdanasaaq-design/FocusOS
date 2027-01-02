**[Expanded V1](prd.md#expanded-v1-planner)** — **Unreleased · ClarityOS** — Added the expanded planner specification and bounded backup reads for large collections and nested histories. Subsequent daily history work advances the export format to v5.

## Training history

Save an exercise as a reusable routine, schedule it in Calendar and record sets, reps, kg or minutes. Review today, seven days or thirty days with front and back diagrams and a text list of trained areas.

## Goals and habits

Record why a goal matters, plan monthly and weekly steps and see completed steps alongside measured progress. Calendar and Goals share each task. Reopening it reverses its contribution. Habit reminder times are for reference only.

## Focus cycles and timer recovery

Focus defaults to a 15-minute long break after four sessions. Change the cycle and rest length globally or per Page. Reloading in the same tab lets you resume Focus or Pomodoro. Elapsed Timer time continues until you save.

## Recurrence and calendar settings

Monthly reminders and tasks use the last day of a short month and return to the original day afterward. Leap-day reminders use February 28 in common years. Gregorian stays primary and Hijri is optional. A prior Hijri primary preference displays Hijri alongside Gregorian. Calendar respects 12-hour and 24-hour display preferences.

## Calendar scheduling

Switch between month, week and day. Preview a move by dragging a task or editing its time, date, duration and priority. See named conflicts, choose a free slot, carry individual unfinished tasks forward and undo the latest move while the day remains open.

## Daily capture and Top 3

Calendar previews comma-separated tasks locally, asks for missing times and lets you edit the date, duration and priority before confirming. Rank up to three tasks for a selected date and complete or reopen the same records shown in Tools.

## Node identity

Conflicting edits keep the original draft visible. Cancel to see the current saved identity. A retry of an already saved identity creates no duplicate event.

## New task draft recovery

Tasks now offer optional private-device recovery. The same attempt ID survives an unconfirmed submission when recovery is enabled. Review and retry after reconnecting. New links to unavailable Pages are rejected.

## Shared task edits

Tasks use the same editor on Pages and in Tools. Conflicting detail or association edits are rejected. Repeating an acknowledged save leaves the record unchanged.

## Field definitions

Custom definitions reject invalid types, duplicate IDs, empty names and malformed option lists. A required checkbox must be checked. File upload is unavailable and existing references remain read-only.

## Study / Work

New Study items open in the shared Node editor. Archived items can be restored after reload. Existing Study trees have a separate migration action after backup.

## Page archive subtrees

Archive now groups a Page and active descendants under a shared operation ID. Restoring a group skips independent archives and Trash. Archived Pages lists the highest archived parents.

## Node archive recovery

Archive children before parents and restore parents first. Page items remain available under Archived items. Retrying a completed archive or restore leaves activity history unchanged.

## Page Builder edit safety

A remote configuration change keeps the local draft visible and blocks stale saves. Explicit reload discards local edits. The same safeguard applies in Settings.

## Phase 7 Page recovery

Separated restoring archived Pages from restoring Trash. Page fields and history now save together, with conflict detection and explicit discard.

## Phase 7 field controls

Tags remain editable until save. New numeric entries retain numeric types. Dated Node saves protect concurrent edits and offer explicit reload on conflicts. Existing file references remain read-only.

**Unreleased** — Dated Page storage and backup v5 with older imports, plus schedule activation and deletion safeguards. The current hosted build cannot import v5. Keep earlier backups.

## FocusOS scope correction

- Removed an unrelated project specification and its roadmap, interface, testing and release requirements. Guided experiences and mobility remain planned.

## 2026-12-30 — Product vision and release plan reconciliation (documentation only)

- Product owner approved a richer cross-life personal operating system vision: optional career, study, time-management, wellness, fitness, routines and other user-defined Pages; instructional motion and guided experiences.
- Retained React, Vite, Tailwind, Firebase and the current Page/Node/Tool/record contracts. Planned additive TypeScript, PWA and licensed instruction assets only when appropriate.
- Revised the sole active roadmap and introduced a bounded December 31 personal-beta release definition. Added the guided-experience specification; historical audit/checklist documents carry explicit superseded markers.
- Reconciled active documentation, benchmark sources, backlog, ownership and verification policies. No application implementation, dependency change, billing change, production data operation or deployment. Phase 4 stays parked, Phase 6 remains next; release acceptance remains evidence-based.

## 2026-12-26 — Pre-implementation audit and documentation reconciliation

- Re-read the complete GPT Project Execution Protocol and applied it as a supplemental workflow, preserving FocusOS owner decisions and roadmap.
- Reconciled current main baseline, Phase 0–3/5 evidence, parked Phase 4 candidates, Phase 6 next action and exact CI references.
- Corrected stale Phase 5 execution labels and immediate-next-action text in active status/backlog documents.
- Reconciled the product/architecture blueprint to the accepted Page, Node, Capability, Tool, Tool View and record boundaries; documented the existing approved stack in `TECH_STACK.md`.
- Reconfirmed existing AUD-086: Profile Setup and SystemPreferences allow primary Hijri while Calendar renders Gregorian month boundaries; retained Phase 8 ownership and withdrew duplicate AUD-111.
- Documentation-only work. No application source, dependencies, Firestore rules, production data or deployment changed.

## 2026-12-24 — Phase 5 authentication and identity (complete)

- Hardened AuthProvider against stale token-validation callbacks and account A-to-B switching; profile snapshots are bound to their owning UID.
- Added a UID-scoped recovery state for Firestore profile permission, unauthenticated and availability errors, with retry and sign-out actions.
- Made onboarding resumable: persist a stable attempt ID and draft first, complete only after preferences and optional first-Page writes succeed, and create the first Page transactionally with create-if-missing semantics.
- Added non-enumerating Firebase password reset.
- Added unit/browser regressions for profile access errors, onboarding partial failures and ambiguous acknowledgements, direct account switching, session restoration, password reset and first-Page persistence.
- Exact-head CI #51607950411 passed on `6c81a6d5ea135334f05d665eeac769925dab7028`: npm ci, lint (23 warnings, zero errors), npm test, production build (1,899 modules), five Firestore emulator suites and authenticated Playwright (30/30).
- Existing npm audit findings (12: 3 moderate, 7 high, 2 critical), lint warnings, Vite chunk-size warning and GitHub Actions deprecation notices remain assigned to Phase 10/CI maintenance. No dependencies, Firestore rules, production configuration/data or deployment changed.

## 2026-12-24 — Approved execution sequence

- Phases 0–3 complete and merged.
- Phase 4 parked by product-owner direction; not marked complete or used as a dependency gate.
- Phase 5 authentication and user identity complete on PR #98; Phase 6 database/backend is queued.
- PR #97 remains open/unmerged. No merge, deployment or production operation performed.

## 2026-12-22 — Phase 3 UI and design system (complete and merged)

- Established semantic CSS colour tokens and Tailwind mappings for the FocusOS palette, including a complete high-contrast palette.
- Added shared spacing, typography, radius, elevation, motion, responsive, density, text-scale and target-size tokens.
- Added the documented UI design system and reusable accessible primitives for actions, fields, cards, feedback, navigation rows, disclosure menus, dialogs and semantic tables.
- Improved Logo, LiveClock, ProgressRing and StatCard accessibility and state handling.
- Fixed TimePicker's minute-rounding/data-loss defect. Added 1,440 valid HH:mm round-trip cases and edit-preservation regressions.
- Added semantic-token WCAG AA contrast tests and presentation-preference contract checks.
- Exact-head CI #51079631267 passed: npm ci, lint (23 existing warnings, zero errors), npm test, production build (1,897 modules), five Firestore emulator regression suites and authenticated Playwright (27 passed, zero failed).
- No dependencies, lockfile, Firebase rules, production data or deployment configuration changed. No production deployment was performed.
- Phase 3 merged through PR #95 as `24c8b1f0a15dfd80d059338811bfe74b323168bd`; Phase 4 is queued and ready to begin.

## 2026-12-22 — Phase 2 UX and information architecture (complete and merged)

- Reconciled `design.md` into the authoritative UX and interaction contract for the four system areas, separate Tools launcher, Page/Node model, Tool Views, onboarding, feature workflows, Calendar, Dashboard, Settings, recovery states, responsive behavior and accessibility.
- Replaced the historical pre-roadmap `docs/FOCUSOS_SITE_MAP.md` inventory with a canonical route, surface and user-flow map aligned to the PRD and accepted decisions D-015–D-031.
- Audited current application routes and the actual Sidebar, Pages, Page runtime, Node detail, Tool launcher, Settings, onboarding, Calendar and Tool/capability registry sources. Documented observed implementation gaps under their owner phases; no application code or data contracts changed.
- Clarified configuration ownership: Pages owns Page composition/lifecycle; Settings owns global preferences and the user-created capability catalogue; Tools launcher owns global Tool defaults; Page Tool Views own per-Page presentation settings.
- Initial exact-head CI run #51028400459 and final exact-head CI run #51029517489 both passed npm ci, lint (23 warnings, 0 errors), unit tests, production build, all five emulator regressions and 27 authenticated Playwright tests. PR #94 was squash-merged into main as 2b3b918. No application code or production deployment changed.

## 2026-12-21 — Phase 1 engineering contracts (complete)

- Added canonical date-key validation, timezone-aware date arithmetic, locale-aware date formatting, stable Calendar month-grid keys and a dedicated cross-timezone regression suite.
- Aligned preference language validation with the existing translation catalogue while preserving the English/en-IN first-run defaults and accepted device-timezone policy.
- Made Firebase default-app initialization reusable during Vite HMR and guarded emulator connection setup against duplicate calls.
- Declared Node.js >=22.12.0 <25 in package and lockfile metadata; hardened environment-file ignore rules.
- Documented date/time, Firebase ownership, stable-ID/retry, error-state and least-privilege workflow permission contracts; accepted D-025–D-031.
- Final exact-head CI run #50821937323 passed npm ci, lint, npm test, production build, all five Firestore emulator regressions and authenticated Playwright on branch head 5d4dd258. PR #93 was squash-merged into main as `76702e2dd81e6131cbee55fe5a2f7102f616907e`. No production data operation or deployment was performed.

## 2026-12-21 — Phase 0 exit accepted

- Passed the Phase 0 exit gate after revalidating the 150-file audited source inventory, 70/70 PR #91 changed-path ownership mapping, 14 PRD acceptance criteria, all 105 recorded finding records and the active-document/internal-link consistency scan across the 29 PR #92 changed documents.
- Verified and closed the seven Phase 0 audit/documentation findings: AUD-001, AUD-002, AUD-003, AUD-021, AUD-105, AUD-106 and AUD-107. The continuous audit now tracks 98 active implementation findings; AUD-022, AUD-068 and AUD-109 remain withdrawn.
- Phase 1 is queued but has not started. PR #91 remains preserved and unmerged as a mixed-phase source branch; PR #92 remains draft because its audited e6acb1d source baseline is not yet integrated into main.
- Documentation-only closeout. No application source, dependencies, Firebase configuration, Firestore rules, production data or deployment changed. No new tests, lint, build, emulator or browser checks were run. Latest code CI remains #47894059378, with one known Goals timezone/date-boundary failure.

## 2026-12-21 — Phase 0 product decisions and traceability

- Accepted D-015–D-024 after the product owner delegated the remaining Phase 0 decisions. D-019 selects universal core Nodes for Study/Work with migration owned by Phase 7; D-024 requires password recovery and makes email verification optional for the initial single-owner release.
- Reconciled PRODUCT_DIRECTION.md, prd.md, architecture.md, design.md, the master roadmap, project status, durable memory, backlog and verification notes with the accepted decisions.
- Added a PRD acceptance-criteria index mapping all 14 criteria to requirement IDs, source areas, existing evidence and owning phases.
- Independently matched all 70 PR #91 changed paths to the 150-file ownership matrix; no changed path is unassigned.
- Documentation-only. No application source, dependencies, Firebase configuration, Firestore rules, production data or deployment changed. No new tests, lint, build, emulator or browser checks were run.

## 2026-12-13 — Phase 0 source audit and documentation reconciliation

- Continued source review across authentication, Page/Node persistence, backup/restore, migrations, Dashboard, Settings, Calendar, Study and legacy specialist routes.
- Added or expanded AUD-088–AUD-110, covering migration-count read amplification, Node/Page draft loss and stale-value overwrites, Study/Calendar query costs, TimePicker and timer validation/continuity, custom-record workflow gaps, Focus Task query truncation, missing progress CI coverage, Node runtime drift, local E2E setup, and Hosting security headers. Additional findings AUD-104–AUD-108 cover non-resumable large Page deletion, PRD/rules/design ownership and capability-scope wording, incorrect Claude registry/navigation guidance, and Page field draft loss on remote snapshots; AUD-109 was withdrawn as a duplicate after its primary-Hijri evidence was merged into AUD-086; AUD-110 records missing least-privilege workflow token permissions.
- Added AUD-104 after reviewing Page subtree deletion batching: a later 400-Page batch failure can leave descendants after the root has already been deleted, making normal retry impossible. Added the required fake-adapter and real-emulator recovery coverage to Phase 7 acceptance.
- Added AUD-105 and corrected PRD, rules.md and design.md ownership wording: Pages is the sole Page Builder; Settings owns account-wide preferences, Dashboard configuration, backup/restore and system-wide behavior.
- Added the initial domain-level requirements-to-code-to-test matrix to docs/CONTINUOUS_PRODUCT_AUDIT.md, mapping 16 retained product areas to implementation, test evidence, known gaps and unresolved decisions.
- Expanded the matrix with detailed first-pass requirement/source/test traceability for Pages, Nodes, Tools/capabilities, Calendar/Timetables, Study/Work, Dashboard, Settings, backup, release and authentication/account isolation, including persistence contracts, test evidence, unresolved decisions and release gaps.
- Added AUD-106 and aligned PRD capability examples with Product Direction: Focus Sessions replace Pomodoro as the target Page capability, reminders are record-linked rather than standalone, generic Tracking is defined as primitives rather than a primary tool, Routines is removed from the composition example, and Timetables remain pending D-018.
- Added AUD-107 and corrected CLAUDE.md's architecture/navigation guidance: legacy module metadata is distinct from Page capabilities, obsolete enabledModules toggles are not the current navigation model, Analytics is derived, Calendar shows secondary Hijri dates rather than a Hijri month grid, and Academics/ComingSoon are unreferenced/unrouted while Settings is marked as a legacy duplicate Page configuration surface. The PRD now also acknowledges partial existing user-created capability creation/Node attachment while keeping typed runtime and Page record management explicitly unverified.
- Added the resumable multi-batch Page deletion invariant to architecture.md; root deletion must not strand descendants after a later chunk failure.
- Reconciled README, Claude instructions and testing documentation with the active Phase 0 roadmap and current audit count.
- Reconciled durable memory, Page-creation product direction, current/legacy data-model guidance, and historical audit/blueprint labels; corrected README's legacy prayer-data and calendar capability claims, pinned manual Firebase commands to the intended project, and blocked unapproved deployment while AUD-060/AUD-079 remain open.
- Clarified that the latest code verification remains the 2026-12-08 exact-head CI run, and corrected README's automated-versus-manual domain test instructions and deployment warnings.
- Completed line-by-line review of all 77 tracked source files and the full test/E2E/script/workflow/primary-configuration source set (nine unit/domain test files, 57 E2E declarations, 16 scripts, both workflows and runtime/build configs). The generated package-lock was assessed through dependency-version and npm audit evidence rather than manually line-by-line. Created an initial 16-area requirements-to-code-to-test map and detailed first-pass domain mappings; acceptance-level traceability, owner decisions and active-doc reconciliation remain.
- Documentation-only changes on docs/layered-roadmap-transition; no application code, dependencies, Firestore rules, production data or deployment changed.
- No tests, lint, build, emulator or browser checks were run in this audit-only batch.

---

## 2026-12-12 — Audit RTL layout completeness

- Confirmed Arabic/Urdu set document direction RTL, but Sidebar positioning, content offset and Page-tree indentation remain physically LTR (AUD-087).
- Added Phase 4 acceptance for logical-direction layout and RTL browser coverage. No UI code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Primary Calendar behavior

- Confirmed Calendar remains a Gregorian grid when Primary Calendar is set to Hijri; only its caption changes, while Dashboard uses the preference for its primary date display (AUD-086).
- Added Phase 4 acceptance for a true Hijri grid or an explicitly narrower preference contract. No calendar preferences or data changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Time Format preference behavior

- Confirmed Time Format preference is respected by LiveClock but Timetable display and TimePicker remain hard-coded to 12-hour time (AUD-085).
- Added Phase 4 acceptance for consistent 12h/24h formatting and canonical HH:mm storage. No preferences or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Reminder recurrence boundaries

- Confirmed monthly Reminders anchored on days 29–31 skip shorter months, unlike the planning recurrence helper which clamps to month end; yearly Feb 29 policy is undefined (AUD-084).
- Added Phase 7 acceptance for a shared recurrence contract and month-end/leap-year tests. No Reminder data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Date Format preference behavior

- Confirmed the Date Format setting is persisted but not consumed by formatConfiguredDate(), so selecting Short/Medium/Long/Full does not consistently affect date displays (AUD-083).
- Added Phase 4 acceptance for a shared dateStyle mapping and cross-locale/timezone tests. No preference data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Page daily-value storage growth

- Confirmed Page daily values are stored in a growing date-keyed map on one Page document, unlike Node values stored per date in a subcollection (AUD-082).
- Added Phase 6 acceptance for per-date storage, migration and backup/restore coverage. No Page values or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Page/Node field value validation

- Confirmed required string fields accept whitespace-only values (AUD-080).
- Confirmed Number/Percentage/Duration inputs persist raw strings rather than schema-normalized numbers across Page/Node/custom field paths (AUD-081).
- Added Phase 6 acceptance for whitespace validation and typed value normalization. No field data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Firebase Hosting deployment target

- Confirmed deploy:hosting invokes firebase deploy without an explicit --project, relying on the mutable CLI default even though the committed .firebaserc currently points to focusos-7cd08 (AUD-079).
- Added Phase 11 acceptance to pin the deployment target explicitly. No deployment or Firebase configuration change was made.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Phase 3 browser quality CI coverage

- Confirmed six Phase 3 Playwright tests covering locale/RTL, keyboard/reduced motion, accessibility and responsive behavior are excluded from standard CI (AUD-078).
- Added Phase 10 acceptance to make them required release checks after known failures are fixed. No CI or test code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Refine active-path audit references

- Corrected AUD-030 and AUD-047 to avoid treating unused NodeFieldValueEditor and unrouted Tasks.jsx as active runtime paths after the AUD-077 import/route review.
- No application code, user data or dependencies changed; no tests, lint or build were run.

---

## 2026-12-12 — Audit unreachable legacy modules

- Confirmed Academics/ComingSoon/Tasks are not active App routes, /tasks redirects, and NodeFieldValueEditor/lib/study.js are not used by the active flows inspected (AUD-077).
- Added Phase 4/6 acceptance for import-graph verification and safe removal/archive of dead modules. No files or Firestore data were deleted.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Sidebar storage resilience

- Confirmed Sidebar's collapsed-state localStorage read and both storage writes are unguarded, unlike the expanded-state read (AUD-076).
- Added Phase 4 acceptance for safe storage helpers and throwing-storage tests. No browser storage or user settings changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Dashboard chart accessibility

- Confirmed line/area chart SVGs lack accessible data alternatives and bar/heatmap values are primarily visual (AUD-075).
- Added Phase 10 acceptance for accessible names and textual data summaries/tables across chart types. No Dashboard code or data changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit mobile Sidebar accessibility

- Confirmed the visually closed mobile Sidebar remains keyboard-focusable and the open drawer has no focus entry/trap, Escape handling or focus restoration (AUD-074).
- Added Phase 4 acceptance for accessible modal-drawer focus management and keyboard tests. No UI code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit shared preference subscription lifecycle

- Confirmed PreferenceRuntime and Sidebar independently subscribe to config, with route remounts recreating listeners and multiple screens performing additional reads (AUD-073).
- Added Phase 4 acceptance for a shared preference store, readiness/error state and route-navigation tests. No preferences or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Re-evaluate and withdraw AUD-068

- Withdrew AUD-068 after inspecting Layout.jsx: the route-content wrapper is keyed by location.pathname, so Page-ID navigation remounts UserPage and clears Page-scoped state. The proposed leakage does not occur through that route transition.
- Removed AUD-068 from active phase tasks and retained a withdrawn audit-trail entry. No application code changed.

---

## 2026-12-12 — Audit Dashboard legacy query bounds

- Confirmed Dashboard subscribes to full legacy deadlines, reminders, Timetables, Pomodoro sessions, Exercise logs and Habit logs without server-side bounds, although several widgets use only current/upcoming records (AUD-072).
- Added Phase 6 acceptance for purpose-specific bounded queries and explicit Habit-history strategy. No user data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Dashboard capability binding behavior

- Confirmed Page/Node Dashboard bindings show metadata and navigation/count placeholders rather than the selected capability's live data, despite “live capability” language in the builder (AUD-071).
- Added Phase 7 acceptance for real capability summary views or a clearly labeled navigation-shortcut contract. No Dashboard data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Tool runtime configuration hydration

- Confirmed Tool runtimes mount before saved defaults load; a late Focus config snapshot triggers an effect that resets the active timer (AUD-070).
- Added Phase 4 acceptance for Tool-settings readiness and delayed-snapshot tests. No Focus sessions or Tool settings changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Tool Launcher settings readiness

- Confirmed Tool Launcher allows saving registry defaults before persisted settings load; a delayed/failed initial read can lead to existing values being overwritten (AUD-069).
- Added Phase 4 acceptance for per-UID readiness and delayed-snapshot protection. No Tool settings or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Page-context state reset

- Confirmed UserPage clears the Page object on Page-ID changes but retains prior Page field values, Activity history and hidden-record Undo state until new snapshots arrive (AUD-068).
- Added Phase 4 acceptance for keyed Page context/reset and delayed-subscription browser coverage. No Page data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit custom capability field behavior

- Confirmed custom capability definitions retain field type/options/required metadata, but the Page runtime renders all fields as text and does not enforce required values (AUD-067).
- Added Phase 7 acceptance for shared typed rendering, normalization and required-field tests. No capability data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Timetable completion read scope

- Confirmed Dashboard and Timetables subscribe to every date-keyed completion document even though both screens only read today's completion map (AUD-066).
- Added Phase 6 acceptance for a current-day document subscription and bounded historical queries. No Timetable data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Timetable activation scaling

- Confirmed setActiveTimetable() writes every Timetable in one batch; Firestore's 500-write limit makes activation fail for collections of 500 or more records (AUD-065).
- Added Phase 6 acceptance for a bounded active-ID design and emulator tests at the operation limit. No Timetable data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Firestore Timestamp backup round-trip

- Confirmed Firestore Timestamp values are JSON-serialized into tagged objects by export, but restore writes those parsed objects directly without rehydrating Timestamp instances (AUD-064).
- Added Phase 6 acceptance for lossless Firestore-value serialization and round-trip tests. No backup was generated or restored; no user data changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit Habit creation retry behavior

- Confirmed Habit creation generates a fresh Activity ID on every add attempt; retrying after an ambiguous committed write can create duplicates (AUD-063).
- Added Phase 8 acceptance for a retained attempt ID, create-if-missing write and failure-injection test. No Habit data or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit long-term Habit streak accuracy

- Confirmed Habit runtimes load all scoped check-ins, but calculateHabitStreak() stops after 520 periods; daily streaks longer than 520 days are under-reported (AUD-062).
- Added Phase 8 acceptance for exact long-term streak calculation and cadence-boundary tests. No Habit records or application code changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit backup export consistency

- Confirmed the v3 backup export fetches top-level collections, singleton documents and Node subcollections in independent Firestore reads. Concurrent edits can produce a mixed-time backup (AUD-061).
- Added Phase 6 acceptance for a defined snapshot-consistency contract and concurrent-write regression coverage. No backup was created or restored; no application code or user data changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit production Firebase environment validation

- Confirmed the Hosting preflight reads process environment and the root .env file but not Vite's higher-precedence .env.production / .env.production.local files, so the validated Firebase project may differ from the one embedded in the production build (AUD-060).
- Added Phase 11 acceptance for validating Vite's effective production environment and testing configuration precedence. No build, deployment, Firebase configuration or production data was changed.
- Documentation-only update; no tests, lint or build were run.

---

## 2026-12-12 — Audit custom capability update validation

- Confirmed updateUserCapability() can persist an empty or whitespace-only name, although addUserCapability() rejects it (AUD-059).
- Added a Phase 7 requirement for symmetric validation and no-write regression tests. No capability data or application code changed; no tests, lint or build were run.

---

## 2026-12-12 — Audit environment-file protection

- Confirmed `.gitignore` does not exclude all standard Vite mode files such as `.env.production`; the audited tree contains only `.env.example`, so no current credential exposure was identified (AUD-058).
- Added Phase 1 hardening to ignore `.env*` by default, explicitly allow safe templates, and clarify that `VITE_*` values are public browser configuration.
- Documentation-only audit update. No application source, environment files, dependencies, Firebase rules, production data or deployment changed. No tests, lint or build were run.

---

## 2026-12-12 — Audit production smoke-test coverage

- Confirmed the production smoke test captures console errors, failed requests and HTTP error responses but does not assert or report them when the application mounts successfully (AUD-057).
- Added a Phase 10 requirement for an explicit critical-request/error policy, successful-run diagnostics and deterministic failure/allowlist coverage. Corrected the stale AUD-041 verification note: route modules already use React.lazy(); the oversized initial/shared chunk still needs dependency profiling.
- Documentation-only audit update. No application code, dependencies, Firebase rules, production data or deployment changed. No tests, lint or build were run.

---

## 2026-12-09 — Audit backup restore size preflight

- Confirmed restore chunking enforces a 6 MiB transaction budget but does not validate Firestore's 1 MiB per-document limit. A malformed oversized record can fail after earlier chunks commit, and retries will repeatedly fail on the same record (AUD-056).
- Added a Phase 6 preflight requirement to reject oversized documents and identify the exact record before any restore write begins. No backup or production data was touched; no tests, lint or build were run.

---

## 2026-12-09 — Audit Node mutation/history failure semantics

- Confirmed Node update/archive/restore/reparent operations commit their primary writes before appending a separate activity event. If the log write fails, the UI can report failure after the mutation has committed; retries can duplicate or omit history depending on the operation (AUD-055).
- Added Phase 7 acceptance for stable operation IDs, atomic or explicitly best-effort logging, and injected-failure retry tests. No Node data or application code changed; no tests, lint or build were run.

---

## 2026-12-09 — Audit accessibility controls and preference editing

- Confirmed that High contrast currently changes only card/input borders and Density only changes card padding; the settings are presented as system-wide controls but do not yet cover the full UI (AUD-053).
- Confirmed SystemPreferences runs normalization on every keystroke, which resets incomplete timezone/locale/text inputs, and its config listener can overwrite unsaved drafts (AUD-054).
- Added Phase 3 design-system, Phase 4 settings-form and Phase 10 accessibility acceptance tasks. No code or user preference records changed; no tests, lint or build were run.

---

## 2026-12-09 — Audit localization scope and first-run timezone policy

- Confirmed the language selector hardcodes six options and omits the partial-translation qualifiers already defined in `LANGUAGE_OPTIONS`; most feature strings still fall back to English (AUD-051). Added Phase 4 selector-copy and Phase 10 localization acceptance.
- Found a default-timezone policy conflict: the product blueprint/memory say Asia/Kolkata, while `preferences.js` defaults to the device-detected timezone. Added owner decision D-020; no existing saved timezone should be changed automatically (AUD-052).
- Added owner decision D-021 for the release scope of the six partially translated languages, D-022 for Page capability/Tool View dual-surface behavior, and D-023 for primary Hijri calendar scope. Phase 0 exit requires D-015–D-018 and D-020–D-023 to be resolved or explicitly excluded; D-019 remains a Phase 1/7 architecture dependency.
- Documentation-only changes; no application code, preference records or production data changed. No tests, lint or build were run.

---

## 2026-12-09 — Expand cross-surface date and locale audit

- Extended AUD-030 beyond preference hydration: shared date helpers still use device-local date arithmetic, hardcoded `en-IN` formatting, and local-time reminder recurrence; Calendar grids, Hijri conversion and Dashboard labels can diverge from the configured timezone/locale.
- Added Phase 1 shared-contract, Phase 4 preference-readiness and Phase 8 feature-consumer acceptance tasks. The exact timezone boundary regression remains open; no code changed and no tests, lint or build were run.

---

## 2026-12-09 — Audit Dashboard data scope and long-lived records

- Confirmed the Dashboard applies a 90-day date filter and 2,000-record cap to one Activity subscription, then uses that result for active Task totals and habit streaks.
- Older open Tasks can disappear from Dashboard totals while remaining available in the Task tool. Migrated legacy Tasks without a date are also excluded, and daily/weekly habit streaks longer than the query window are under-reported (AUD-050).
- Added a Phase 9 acceptance gate to separate long-lived active records/full streak history from bounded recent-activity widgets. No application code changed; no tests, lint or build were run.

---

## 2026-12-09 — Validate Page navigation correction and account state surfaces

- Confirmed PR #91 contains the reported Sidebar spacing correction: it removes the extra `pt-1` top gap before Page entries. The change remains unmerged and has not received visual desktop/mobile acceptance.
- Expanded the navigation audit to cover active Page state on embedded Tool Views and search results beneath collapsed ancestors; these behaviors remain unfixed in the integration branch (AUD-048).
- Expanded the account-isolation audit to include UserPage's retained related-data state when the UID changes directly (AUD-049). A central AuthProvider session-boundary reset should unmount all protected surfaces before the next account loads.
- No application code changed. No tests, lint or build were run.

---

## 2026-12-09 — Audit authentication identity boundaries

- Traced the Firebase auth-state callback and protected-route lifecycle. A direct UID change does not clear the previous published user before awaiting the new token, so protected UI can remain mounted during the transition (AUD-049).
- Confirmed additional state retention in Dashboard, ToolLauncher, PreferenceRuntime, StandaloneTool and NodeDetail. ToolLauncher also retains edited-tool markers, which can cause previous-account defaults to be written to the newly authenticated account.
- Added a Phase 5 acceptance gate for direct A-to-B switching, delayed token validation and zero cross-account state leakage. This is a P1 security/data-integrity issue; no auth code was changed during Phase 0.
- Documentation-only changes; no tests, lint or build were run.

---

## 2026-12-09 — Audit create safety, custom fields and Page navigation

- Identified additional retry-idempotency gaps: Goal/custom Activity and user-defined capability creation use auto-ID writes, so a retry after an ambiguous acknowledgement can create duplicates (AUD-046).
- Compared the declared Node/Page field types with all three value-rendering paths. File storage is not implemented, and File/Duration handling differs across Page and Node views (AUD-047).
- Traced Page Tool View routes and Sidebar tree behavior. The owning Page loses its active state on embedded routes, and search can hide nested matches under collapsed ancestors (AUD-048).
- Extended Phase 7 and Phase 4 acceptance tasks; added the Node field editor's local-timezone date-key behavior to AUD-030. Documentation-only audit changes; no application code, Firebase rules, dependencies, data or deployment changed. No tests, lint or build were run.

---

## 2026-12-09 — Validate file ownership by dependency scope

- Mapped all 70 files changed by PR #91 to the new ownership matrix. The changes span 10 phases, confirming that the PR must be decomposed into phase-ordered work rather than merged as one mixed implementation batch.
- Rechecked ownership semantics, not just inventory coverage. Moved `src/lib/firebase.js`, `src/lib/preferences.js` and `src/lib/dates.js` to Phase 1 because they define shared Firebase, preference and date/timezone contracts consumed by later domains (AUD-045).
- The matrix still assigns every one of the 150 baseline files exactly once. Phase counts are now P1=15, P5=4 and P8=24; all other phase allocations are unchanged.
- Updated Phase 1 roadmap and backlog gates. Documentation-only changes; no application code or Firebase configuration changed. No tests, lint or build were run.

---

## 2026-12-09 — Continue Phase 0 source audit

- Corrected the audit's initial-bundle diagnosis: `src/App.jsx` already uses `React.lazy()` for route modules. The 647.96 KB initial/shared chunk warning remains, but its dependency composition must be profiled before prescribing more code splitting (AUD-041).
- Confirmed a Page lifecycle edge case: restoring a parent currently clears Trash state from descendants that were independently trashed before the parent operation (AUD-043).
- Confirmed Dashboard read failures can be presented as empty/partial data because most subscriptions lack visible error and retry handling (AUD-044).
- Corrected the onboarding terminology assessment: the first-Page input label is accurate, but the subtitle and explanatory copy still use “node” and “Workspace” inconsistently (AUD-020).
- Updated the sequential roadmap and Phase 0 backlog. Documentation-only changes; no application code, dependencies, Firebase rules, production data or deployment changed. No new tests, lint or build were run in this audit batch.

---

## 2026-12-08 — Adopt layered product roadmap and file ownership

- Added the sequential architecture-first development roadmap covering product definition, architecture, UX, UI, frontend, authentication, database, core platform, feature modules, Dashboard integration, quality and release.
- Added a primary file ownership matrix covering all 150 tracked files in the audited integration branch.
- Established one active phase at a time, file freeze after phase acceptance, and a documented exception process for necessary fixes.
- Began Phase 0 repository audit and documented the latest exact-head CI failure and current architecture/UX findings.
- Documentation-only transition; no application code, Firebase rules, production data or deployment changed.

## 2026-12-07 — Add capability checklist to Page creation

- Added optional, collapsed-by-default feature checklists to root Page creation and both child-Page creation entry points. Users can select built-in or user-created capabilities before saving; selecting none still creates a blank Page.
- Extended `addPage` to accept and normalize optional initial Page configuration. Existing callers retain the prior empty-Page defaults. The capability draft resets when the authenticated account changes.
- Added data-layer regression assertions for selected capability persistence and the default hidden navigation state.
- Lint, data-layer, browser and build verification are pending on the updated PR head.

---

## 2026-12-07 — Align sidebar Page navigation spacing

- Removed redundant top padding above the user-created Page tree so Page links follow the same vertical rhythm as fixed system navigation entries.
- Preserved the existing Page visibility rules, hierarchy indentation, ordering and persisted data.
- Visual/browser verification is pending; this is a focused UX correction, not a claim that the broader navigation audit is complete.

---

## 2026-12-07 — Establish continuous full-project audit

- Added `docs/CONTINUOUS_PRODUCT_AUDIT.md` to track file-by-file review, requirements traceability, findings, severity, regression tests and release-readiness gates alongside Phase 2.
- Inventoried all 167 tracked paths. This is inventory coverage only; full line-by-line frontend/backend and documentation review remains in progress.
- Reconciled stale Node-first / Workspace wording in the historical product architecture blueprint with accepted decision D-002 and the current Page/Node separation. Added an explicit supersession note rather than changing data models or initiating a migration.
- Recorded the audit process and next workstreams in `PROJECT_STATUS.md`. No application code, production data, Firestore rules, dependencies or deployment changed.

---

## 2026-12-07 — Complete Phase 2A and accept the package gate

- Closed P2A-01 through P2A-05 after CI #47822433992 passed verify, all five Firestore emulator checks and 49/49 authenticated Phase 2 browser tests on exact head `1e8e6c36bdfb81f37fa5b7629ba7049356366854`.
- Hardened Study Node creation with preallocated attempt IDs and transaction create-if-missing; the Node and deterministic creation-history entry are committed atomically. An unchanged retry after an ambiguous response reuses the same Node ID without overwriting or duplicating the Node.
- Added explicit Node restore failure/retry coverage and documented parent-first archive/restore semantics.
- Added acknowledged-write status feedback for Task completion, reopen, archive and restore; browser tests now wait for the Firestore write confirmation before reloading.
- Added the integrated authenticated Page/Node/Task journey: Page-associated Node hierarchy, shared Task edit from a second Page view, Page reparent/deletion and preservation of surviving Task identity/associations and Node hierarchy.
- Phase 2 estimate reforecast to 54% provisional; P2B is now the sole active package. Phase 3 remains frozen.
- No production data, Firestore rules, dependency versions or deployment changed.

---

## 2026-12-06 — Restore reliable Firebase startup and enforce Phase 2-first delivery

- Diagnosed the PR #91 Playwright startup failure from the retained trace: Firebase initialization threw `TypeError: ie is not a constructor` inside a generated Firebase core chunk. The missing Sign in button was a symptom of the app's Startup error screen.
- Removed the custom Rolldown rule that split Firebase internal packages into multiple chunks; restored Vite's known-good default build configuration. Verification is running in CI #1227; no success is claimed until the browser suite passes.
- Corrected project execution order: Phase 2 is the sole active phase and must pass its exit gate before Phase 3 implementation starts. Earlier partial Phase 3 code already on PR #91 is frozen, not expanded in parallel.
- Reconciled active status records to Phase 2 48% and Phase 3 25% as provisional implementation estimates only. Package completion still depends on acceptance evidence.

---

## 2026-12-06 — Phase 2/3 implementation checkpoint

- Branch: `work/phase-2-3-mainline-integration`; PR #91 remains open, draft and unmerged. Code checkpoint: `640c2ff`.
- Page lifecycle now uses `archiveRootId` to identify descendants archived by a specific root operation and `archivedBeforeTrash` to preserve each Page's prior archive state through Trash. Independently archived and already-trashed descendants are not accidentally restored.
- Analytics date windows use configured-timezone local date keys and UTC calendar-day arithmetic, with DST-boundary regression coverage.
- Page Runtime, Page Builder, Settings Hub and the authenticated profile gate now surface Firestore read failures with retry actions. Page/Settings owner-scoped state is reset when the authenticated UID changes.
- Core forms now expose accessible names. An authenticated browser audit checks form labels, icon-only button names and primary main landmarks across core and legacy routes; the current expanded E2E run is still pending.
- Firebase build dependencies are split into smaller chunks. The main App chunk fell from approximately 647 KB to 77 KB; no generated JS chunk exceeds 500 KB. This is a chunk-size improvement, not a measured reduction of the same ratio in total initial transfer.
- CI #47652491965 passed verify, emulator regressions and **50/50 Playwright tests**. CI #47654203369 passed install, lint, unit/domain tests and production build; its expanded emulator/browser job is still running.
- Latest lint: **18 warnings, 0 errors**. Remaining warnings are mainly state-reset effects and fast-refresh export boundaries; the warning inventory still needs cleanup.
- Dependency audit still reports transitive `@grpc/grpc-js` advisories through Firebase. The automatic fix preview proposes downgrading Firebase to 9.14.0; no forced downgrade was applied. A compatible targeted resolution or documented non-exposure review remains open.
- Phase estimates: **Phase 2 — 48%**, **Phase 3 — 25%**. These are implementation-scope estimates, not acceptance pass rates. Remaining work packages and the expanded current browser gate remain open.

---

## 2026-12-06 — Page subtree archive, timezone-safe analytics and runtime read recovery

- Page archive now marks the full non-trashed subtree; restoring an archived root restores its non-trashed descendants. The Archived Pages list shows only subtree roots and preserves Trash/retention as a separate state.
- Analytics date ranges now use configured-timezone date keys and UTC day arithmetic, with DST-boundary and invalid-range regression coverage.
- Page Capability Runtime now surfaces Firestore activity/Page subscription errors and provides a retry action.
- Corrected Playwright regression expectations and sequencing for multiple Task placements, Goal target-reached status, Node archive persistence and ambiguous parent-name locators. CI verification is pending for the browser suite.

---

## 2026-12-06 — Retry-safe Timetable creation

- New timetable saves now allocate the document ID before the write and use a Firestore create-if-missing transaction. The editor retains the same ID and normalized draft across retries after ambiguous responses.
- Entry IDs generated while explicitly repairing malformed legacy rows are retained across retries, so a successful first write followed by a lost response cannot rewrite IDs and orphan date-based completion history.
- Existing timetable edits continue to update the existing timetable document. Verification is pending the consolidated local run.

---

## 2026-12-06 — Timetable duplicate and missing ID repair

- Timetable normalization now detects duplicate entry IDs and assigns unique repair placeholders so editing/removing one malformed row cannot unintentionally mutate its duplicate sibling.
- Missing/duplicate IDs remain visibly invalid and cannot receive completion check-ins. If their times are valid and do not overlap, the owner can explicitly save the timetable to assign fresh stable IDs. Invalid time ranges, conflicts and malformed non-array collections still block saving.
- Added pure regression coverage for missing IDs, duplicate IDs, explicit repair eligibility and malformed collections. Verification is pending the consolidated local run.

---

## 2026-12-06 — Focus and Fitness association recovery

- Focus now keeps Node and Task association read errors separate and can retry both listeners. Goals retries Node association reads. Workout and Measurement keep Node and Goal read errors independent and provide a shared retry that re-establishes both subscriptions.
- Successful snapshots clear only their own source error; a successful Node listener cannot hide a failed Goal listener, or vice versa. These read failures remain separate from record mutation errors.
- Verification is pending the consolidated local run.

---

## 2026-12-06 — Complete Page Activity subscription results

- Page-scoped Activity subscriptions now wait for both the direct `pageId` query and the `pageIds` association query before emitting a result. A successful listener can no longer hide an error from the other listener or publish an incomplete result as complete.
- Page Capability Runtime clears stale Activity results when a subscription fails and restores them only after a successful retry.
- Verification is pending the consolidated local run.

---

## 2026-12-06 — Localization coverage regression assertions

- Added pure checks that every non-English language option explicitly discloses partial translation coverage, untranslated keys do not render blank, and unsupported language codes fall back to English.
- Existing RTL normalization tests remain in the same preferences contract suite. Verification is pending the consolidated local run.

---

## 2026-12-06 — Retry-safe Task creation

- New Task creation now retains a unique attempt ID across retries of the unchanged form and uses a Firestore create-if-missing transaction. An ambiguous write response therefore cannot create a duplicate Task.
- The attempt signature uses the user's Task inputs rather than the generated current-date field, so retry after local midnight still converges on the original write. A successful create clears the attempt; a separate intentional Task submission gets a new ID.
- Verification is pending the consolidated local run.

---

## 2026-12-06 — Preserve Settings drafts and isolate account state

- Settings read retries now preserve unsaved preference, Dashboard and Page drafts instead of allowing refreshed snapshots to overwrite local edits.
- Switching authenticated users clears the prior account's profile, preferences, Pages, Nodes, capabilities and Dashboard state before loading the new owner's data.
- Personal settings and Page/capability writes remain blocked when their required source reads have failed.
- Verification is pending the consolidated local run.

---

## 2026-12-06 — Settings subscription recovery

- Settings now surfaces profile, global configuration, Page, Node and user-capability subscription failures independently, with a Retry action that recreates all listeners.
- Personal settings cannot be saved until the authoritative configuration snapshot has loaded and while profile/config reads are failing. Page and capability mutations are blocked when their required source subscription is unavailable, avoiding writes based on stale or empty fallback state.
- Verification is pending the consolidated local run.

---

## 2026-12-06 — Correct chronological Measurement deltas

- Measurement history now compares each entry only with the nearest strictly earlier record of the same name and unit. Older entries no longer compare against newer values, and different units are never subtracted.
- Added pure regression assertions for chronological order, unit mismatch, different measurement names and malformed dates, plus authenticated browser coverage for a current value compared with the prior day's value.
- Verification is pending the consolidated local run.

---

## 2026-12-06 — Retry-safe Calendar event creation

- Calendar event creation now allocates a reminder document ID before writing and retains it while the unchanged form is retried. A Firestore transaction creates the reminder only when absent, preventing duplicate events after ambiguous write responses.
- Existing event edit/delete paths continue to use the original reminder ID. The new event flow remains owner-scoped and does not alter recurring-event source semantics.
- Verification is pending the consolidated local run.

---

## 2026-12-06 — Retry-safe Workout and Measurement creation

- New Workout and Measurement submissions now allocate an attempt ID and retain it while the unchanged form is retried. A Firestore transaction creates the Activity record only when absent, preventing duplicate logs after an ambiguous write response.
- Successful submission clears the attempt token; a later intentional submission receives a fresh ID even when every field is identical. Editing continues to update the original record ID.
- Added pure attempt-ID assertions and authenticated browser coverage for two intentional identical Workout submissions. Verification is pending the consolidated local run.

---

## 2026-12-06 — Retry-safe Goal progress logging

- Goal progress submissions now receive a unique attempt ID retained while the same value/unit/date is retried. A Firestore transaction creates the progress record only when absent, preventing an ambiguous network response from double-counting a committed log.
- A separate intentional log receives a new ID, even when its value and date match a previous entry. Existing Page associations and Goal linkage are preserved.
- Added pure ID-contract assertions and extended the authenticated Goals browser scenario to verify two intentional same-value entries remain distinct. Verification is pending the consolidated local run.

---

## 2026-12-06 — Node Detail read-error isolation

- Separated Node collection errors from custom-capability definition errors so a successful Node snapshot cannot hide a failing capability listener.
- Added a dedicated retry action for Node activity history; retry recreates the listeners and a successful history snapshot clears its error.

---

## 2026-12-06 — Calendar dialog keyboard accessibility

- Calendar's event dialog now receives initial focus, traps Tab/Shift+Tab within the dialog, closes on Escape, and restores focus to the opening control when dismissed.
- Added an accessible dialog title association and authenticated browser coverage for initial focus, Escape dismissal and focus restoration. Verification is pending the consolidated local run.

---

## 2026-12-06 — Capability configuration hardening

- Added a shared capability-key normalizer that ignores malformed non-string/blank entries, trims valid strings and removes duplicates while preserving unknown string keys for forward compatibility.
- Page configuration and Node Detail/custom-capability rendering now use the safe normalizer, preventing malformed legacy capability arrays from crashing render paths.
- Node custom-capability data now exposes a retry action for definition/value read failures. Pure assertions cover malformed and duplicate keys. Verification is pending the consolidated local run.

---

## 2026-12-06 — Idempotent recurring Task generation

- Recurring Task completion now derives a deterministic next-occurrence ID from the source Task ID and next due date, preventing duplicate occurrences after an ambiguous write response and user retry.
- Added a Firestore transaction helper that creates a deterministic Activity record only when absent. A retry leaves an already-created occurrence and any subsequent user edits untouched.
- Added pure ID-contract assertions and an authenticated browser scenario that completes, reopens and completes the source Task while expecting only one next occurrence. Verification is pending the consolidated local run.

---

## 2026-12-06 — Tool Launcher settings read recovery

- Tool Launcher now separates global-settings subscription failures from save errors and provides a Retry action that re-establishes the settings listener.
- The retry preserves any locally edited defaults and does not write settings; successful snapshots clear the read error. Verification is pending the consolidated local run.

---

## 2026-12-06 — Page capability runtime read recovery

- Page-embedded tool runtime now reports Firestore read failures for capability activity and Page association subscriptions instead of silently rendering empty tool data.
- A shared Retry action re-establishes the affected runtime listeners. Successful snapshots clear the corresponding error; retry does not write or alter capability records.
- Verification is pending the consolidated local run.

---

## 2026-12-06 — Study and Node Detail subscription recovery

- Study now separates Node subscription read failures from mutation errors and provides a Retry action that recreates the Node listener.
- Node Detail now exposes a Retry action for Node, custom-capability and activity subscriptions; activity read errors clear when a later snapshot succeeds.
- Retry only re-establishes listeners and does not mutate Node data. Verification is pending the consolidated local run.

---

## 2026-12-06 — Correct Study Node parent choices

- Fixed the Study move selector's ancestry check: it previously excluded ancestors (which are valid destinations) instead of excluding descendants (which would create cycles).
- Parent choices now use the actual descendant graph, allowing moves to any active ancestor or other active Node in the Study namespace while excluding the selected Node and its descendants. The data layer continues to enforce authoritative cycle and namespace validation.
- Added browser coverage that moves a nested grandchild directly to an ancestor and verifies the resulting parent after opening the Node. Verification is pending the consolidated local run.

---

## 2026-12-06 — Node Detail hierarchy management

- Added an explicit parent selector and Move Node action to Node Detail, complementing the Study tree's immediate move selector.
- Candidate parents are restricted to active Nodes in the same module and exclude the current Node and its descendants. The data layer remains authoritative and validates the move, rebuilding derived descendant paths and preserving Node values/activity.
- Added browser coverage to move a nested Node from Node Detail, reload, and confirm the new parent and grandchild hierarchy persist. Verification is pending the consolidated local run.

---

## 2026-12-06 — Page Tool View placement management

- Added placement duplication with a new stable ID and a copy of the original view-local configuration; records remain shared and are not copied.
- Added Move up/Move down controls so users can order Page tool placements. Reordering changes only the Page's placement array.
- Extended the authenticated browser scenario to add Tasks and Focus placements, duplicate Tasks, reorder Focus, save and confirm all three runtime views. Verification is pending the consolidated local run.

---

## 2026-12-06 — Calendar and Timetable read-retry feedback

- Calendar and Timetables now distinguish subscription read failures from save/delete errors and expose explicit retry actions that recreate their Firestore subscriptions.
- Retry clears the prior read error and re-subscribes without changing event, timetable or completion records. Verification is pending the consolidated local run.

---

## 2026-12-06 — Independent Calendar Page and Node filters

- Added independent Page and Node filters to the Calendar; when both are selected they compose as view constraints, without changing event or Task records.
- The same filter contract applies to linked Calendar events and open Task deadlines. General/unlinked records remain visible only when the corresponding dimension is set to All.
- Added pure contract assertions and an authenticated browser scenario for Page-only, Node-only, combined and cleared filters. Verification is pending the consolidated local run.

---

## 2026-12-06 — Node restore hierarchy safety and E2E archive corrections

- Added a pure restore validator that checks authoritative parentId ancestry, rejects archived ancestors, missing parents, cross-module ancestry and cycles.
- Node archive/restore data operations now validate the target Node and enforce parent-first restoration; archived descendants must be restored after their ancestors.
- Added domain regression cases for archived ancestors, valid parent-first restoration, missing ancestors and cycles.
- Corrected three Playwright archive/restore selectors: a Page restore fixture referenced an undefined variable, and archived-row locators selected the text container rather than the row containing its Restore action.
- Verification has intentionally been deferred for the requested consolidated local PC test session. These changes are implemented but not yet locally verified.

---

## 2026-12-05 — Safe Node archive hierarchy

- Added a recursive descendant query and blocked archiving a Node while any active descendants remain, preventing active child/grandchild Nodes from disappearing beneath an archived parent.
- Added domain coverage for nested descendant traversal and authenticated browser coverage for the guard plus archived parent/child discoverability after reload.
- Independently archived descendants remain independently restorable; Node values and activity are not deleted.
- CI verification is pending.

---
## 2026-12-05 — Node capability configuration persistence test stabilization

- CI #475381 passed lint, unit/domain tests, build and all five emulator regressions, but Playwright reported 45/46 due to an immediate Identity editor close/reopen assertion after saving Node capability configuration.
- Reworked the browser test to verify the persisted Default view after a full page reload, directly testing the persistence contract instead of an immediate component transition.
- Verified by CI #47539207924: verify, all five emulator regressions and Playwright 46/46 passed.

---
## 2026-12-05 — Focus stable-ID retry emulator coverage

- Extended the shared-record Firestore emulator scenario to write a Focus session, retry the same stable ID, and verify one durable document with preserved creation timestamp and Task/Node associations.
- Verified by CI #47538792879: verify, all five emulator regressions and Playwright 46/46 passed.
- This simulates an ambiguous response at the data layer; a true SDK transport-failure injection and legacy pomodoroSessions preservation remain open.

---
## 2026-12-05 — Sidebar navigation error feedback

- Sidebar now surfaces Firestore Page-navigation subscription failures as an accessible alert with a Retry action.
- Navigation cache is keyed by authenticated UID; stale Pages from a previous account are not rendered after sign-out or account switch.
- Verified by CI #47538555091: verify, all five emulator regressions and Playwright 46/46 passed.

---
## 2026-12-05 — Production dependency audit triage

- CI audit preview reports four high vulnerabilities in production Firebase/Firestore dependencies through `@grpc/grpc-js@1.9.16`.
- npm's suggested Firebase 9.14.0 remediation is a semver-major downgrade; no dependency or lockfile change was accepted without compatibility verification.
- Follow-up is to evaluate a compatible Firebase SDK update or narrowly scoped override and run full emulator/browser verification. No force fix was applied.

---
## 2026-12-05 — Timetable malformed-data resilience

- Added safe normalization for malformed timetable entry collections and null/non-object legacy rows so timetable list/editor/active views can render without throwing.
- Invalid placeholders are visibly flagged in the active schedule, cannot receive completion check-ins, and must be repaired before the timetable can be saved from the editor.
- Added domain tests for non-array collections and malformed rows. Verification is pending in CI #47538117159.

---

## 2026-12-05 — Timetable deletion safety

- Added an explicit confirmation before deleting a timetable, preventing accidental removal from the editor.
- Extended authenticated Playwright coverage to verify cancellation leaves the timetable intact, confirmation deletes it, and deleting the active timetable removes the active schedule panel.
- Verified by CI #47537472785: Playwright 46/46 passed, including cancel/confirm and active schedule cleanup. Malformed-data and read/write failure cases remain open.

---

## 2026-12-05 — Reminder recurrence input hardening

- Made `nextOccurrence` return `null` for missing reminder data, malformed/invalid anchor dates and invalid reference dates instead of entering a futile recurrence scan.
- Added core regression assertions for each malformed-input case. Existing recurrence tests continue to cover daily/weekly/monthly/yearly behavior, leap-day search and DST boundaries.
- Verified by CI #47537472785: verify, all emulator regressions and Playwright 46/46 passed. The wider recurrence package remains open.

---

## 2026-12-05 — Phase 2/3 CI regression isolation

- Reconciled the latest PR #91 head and CI evidence: verify and all five Firestore Emulator regressions passed; Playwright reported 45 passed / 1 failed.
- Confirmed the sole failure was the Focus association fixture's exact Priority label locator, not a demonstrated Task persistence failure. Reused the established `submitTaskForm` helper already used by passing Task tests.
- Study reparent and Focus activity-snapshot readiness regressions now pass on the latest CI head. The selector correction requires a fresh CI run before the browser suite is considered green.
- Kept Phase 2/3 estimates at 44% / 18%; no package completion is inferred from a partial browser run.

---

## 2026-12-05 — Focus timer readiness and Study reparent stabilization (verification pending)

- Kept Study Node parent overrides visible until the Firestore subscription confirms the committed parent, preventing an older snapshot from reverting the controlled selector during a reparent write; overlapping moves are disabled while pending.
- Added an explicit activity-snapshot readiness state to Focus views and an accessible `aria-busy` marker; the browser test now captures its session-count baseline only after the initial snapshot arrives.
- Latest prior CI #475112 passed verify and emulator regressions but reported 41/43 Playwright tests. The two observed failures are addressed here; this commit requires a fresh full CI run before either regression is marked verified.
- Phase 2/3 estimates remain 44% / 18%; no deployment, Firestore rules change, production-data operation or dependency change.

---

## 2026-12-05 — Phase 2/3 verified integration milestone (CI #474911)

- Added Node schema editing and strict field validation, including reserved progress-key protection and required-value enforcement for Node/custom-capability data.
- Added built-in capability configuration, independent Node navigation/Dashboard presentation, dated leaf progress values, derived child progress aggregation, activity/history feedback, and archived-Node restore after reload.
- Added independent Page and Node associations to Calendar events and verified create/edit/delete persistence across reload.
- Improved standalone Tool settings-read error feedback and launcher routing coverage.
- Explicitly labelled non-English language options as partial; expanded responsive checks to 320/375/768/1280px and timer tests to cover reset, pause/resume and break transitions.
- CI [#47491124647](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47491124647) passed verify, emulator regressions and all 42 Playwright tests on head `1def93fd`.

---

## 2026-12-05 — Node schema, presentation and archive recovery

- Added a Node detail schema editor for custom fields and supported progress tracking types, targets and units.
- Added strict Node field-schema validation at the Firestore data boundary and pure tests for malformed, duplicate and unsupported field definitions.
- Added independent Node navigation/Dashboard visibility, collapse default and ordering controls; these do not mutate Page navigation.
- Added an Archived Nodes list and error-safe restore action so archived Study Nodes remain recoverable after reload.
- Expanded authenticated browser coverage for schema/presentation persistence and archive/restore across reloads.
- Latest code head `819fdc4b`; CI #47487304698 is queued.

---

## 2026-12-05 — Node schema and presentation controls

- Added a Node detail schema editor for custom fields and supported progress tracking types, targets and units.
- Added strict Node field-schema validation at the Firestore data boundary and pure tests for malformed, duplicate and unsupported field definitions.
- Added independent Node navigation/Dashboard visibility, collapse default and ordering controls; these do not mutate Page navigation.
- Expanded authenticated Study Node browser coverage to verify schema and presentation settings persist after reload.
- Corrected the custom-capability E2E route to `/settings/configuration`; CI #47484387198 was 39/40 Playwright tests. Latest implementation head requires a fresh full run.

---

## 2026-12-05 — Node schema editing and validation

- Added a Node detail schema editor for custom fields and supported progress tracking types, targets and units.
- Added strict Node field-schema validation at the Firestore data boundary and pure tests for malformed, duplicate and unsupported field definitions.
- Expanded authenticated Study Node browser coverage to verify schema persistence after reload.
- Corrected the custom-capability E2E route to `/settings/configuration`; `/settings` is the Settings hub. CI #47484387198 was 39/40 Playwright tests; the route correction and schema package require a fresh latest-head run.

---

## 2026-12-05 — Node capability field accessibility

- Connected custom capability field labels to their corresponding inputs with stable DOM IDs so assistive technology and Playwright can address fields by label.
- This completes the accessible input contract for the new custom-capability assignment and value-persistence flow.

---

## 2026-12-05 — Node custom capability assignment

- Added active user-created capability definitions to the Node Identity editor, alongside built-in capabilities. Assignment retains stable `custom:<id>` keys and leaves existing assignments untouched unless explicitly changed.
- Added authenticated Playwright coverage for creating a custom capability with a field, attaching it to a Node, saving a value and verifying the value after reload.
- Corrected the remaining ambiguous `Tasks` badge assertion from CI #47483573857 (38/39 browser tests passed; verify and emulator jobs passed). Full rerun is required before marking the Node package complete.

---

## 2026-12-05 — PR #91 browser regression corrections

- Updated Dashboard layout persistence E2E to wait for the explicit settings-save confirmation before reloading, avoiding a race with the asynchronous Firestore write.
- Scoped Study hierarchy E2E assertions to semantic headings and tree buttons, avoiding strict-mode ambiguity from duplicate text in breadcrumbs, options and detail panels.
- CI #47414028362 passed verification and Firestore Emulator regressions; its browser run had 37 passes and these 2 assertion failures. The corrected browser suite is pending rerun; no acceptance package is marked complete from this correction alone.

---

## 2026-12-05 — Phase 2/3 current-main integration batch (PR #91)

- Integrated editable Goals with measurable targets, progress history, status changes and archive behavior.
- Expanded Workout and Measurement workflows with dated records, units, editing/archive and Node/Goal associations.
- Integrated Dashboard layout/widget configuration, ordering, duplication/removal and saved-layout handling; made the selected layout persist even if state updates race with save.
- Integrated Calendar recurrence and regional preferences, aligned the language selector with the currently supported catalogue, and retained the shared habit cadence/target/week-start rules in `src/data/habitRules.js`.
- Added deterministic, retry-safe Study/Work migration from five legacy collections into the generic Study Node hierarchy, preserving source rows, source metadata and original payloads; added partial-failure/retry and arbitrary-depth parent-chain assertions.
- Prevented Dashboard double-counting when legacy Habits, Focus sessions or Workouts are represented by additive imported activity records; added pure regression coverage and included it in `npm test`.
- Added contextual button attribute forwarding, Node activity subscription error handling, and browser coverage for Goals/Fitness, Dashboard persistence, Task archive/search, Page save failure, regional settings, responsive layout, keyboard focus and reduced motion.
- Added `docs/testing.md` with the package-level verification contract.

**Verification:** pending. No local tests, lint or build are claimed; no GitHub Actions result is currently visible for PR #91. The phase estimates remain 44% / 18% until package acceptance gates pass. No Firestore rules, dependencies, production data or deployment changed.

---

## 2026-12-04 — P2C-02 Habits completed

- Added calendar-period habit rules for daily/weekly/monthly cadence, target counts, deterministic check-in IDs and streak calculations using the saved week-start preference.
- Made legacy daily streak and 30-day history date-key calculations timezone-safe.
- Expanded the shared Habits runtime with definition editing, archive/restore, optional reminders, target progress, idempotent check-ins and history.
- Added explicit retry-safe legacy import from `meta/habitList` and `habitLogs`, preserving source records and reusing stable IDs across standalone/Page associations.
- Added focused unit, migration failure/retry and authenticated browser tests. CI #836 passed verify, Firestore emulator regressions and all browser tests. The authenticated scenario verified add/edit/archive/restore, weekly targets, optional reminder persistence, check-in idempotency, history and shared Page/standalone record identity. Fake-Firestore tests verified partial-failure retry, source retention and cross-Page association reuse. P2C-02 is complete; Phase 2 is now 44%, Phase 3 remains 18%. Reminder delivery remains in P2B.

---

## 2026-12-04 — Continuous Phase 2/3 progress reconciliation

- Refreshed the source-of-truth baseline to main `8024862f392fd21ac9066cc222a0dc1db99d6dcf` after PR #87 merged.
- Recorded evidence-based estimates at the audit baseline: Phase 2 40%, Phase 3 18%. After the P2C-01 timer correction and successful CI #818 browser verification, Phase 2 is now estimated at 42%; Phase 3 remains 18%. Estimates include partial implementation but do not count unverified acceptance criteria as complete.
- Corrected stale P2A-01 branch and PR #70 review-state references; P2A-01 is merged with save-error and permission-state checks still open.
- Implemented P2C-01 Focus timer reliability on PR #89: both timer surfaces use pure countdown updaters, guarded completion effects, stable session IDs and idempotent Firestore writes. Added timer lifecycle unit tests and standalone/Page browser regression scenarios. CI #818 passed lint, tests, build, emulator regressions and all browser tests, including one-session completion and history persistence after reload in standalone and Page Focus. P2C-01 remains partial for failure/retry injection, pause/resume/reset, associations and legacy preservation.
- Established per-work-package progress reconciliation as a required implementation/documentation step.

---

## 2026-12-04 — P2A-01 Page Builder/runtime (in progress)

**Branch:** `feat/p2a-01-page-builder-runtime`

- Added Page custom-field configuration to the canonical Pages Builder, reusing the existing field builder and validating field names, stable IDs and Select options before save.
- Added Page child-content and collapsed-by-default sidebar configuration, plus independent Dashboard ordering for pinned Pages.
- Fixed Page Builder selection so an initial `?edit=<pageId>` is applied once and newly created Pages remain selected until the Firestore snapshot includes them.
- Added loading, subscription-error and Page-field save feedback for Page Builder/runtime data.
- Extended authenticated Playwright coverage for the empty Page state; field validation and persistence across refresh/re-login; capability navigation; sidebar and Dashboard visibility/order; child Node association; and configured Task tool-view rendering.
- Added optional Firestore subscription error callbacks for Pages, Nodes and user capabilities.
- Preserved the distinction between explicit sidebar visibility and automatic navigation promotion from Dashboard pinning, including when a Page is unpinned.
- Updated the phase handoff and verification record with the user's Windows results: install/tests/build passed; lint reported 25 warnings and 0 errors; npm reported 11 vulnerabilities including 1 critical.

**Verification:** the user's local Windows run on main `283fb2f` passed `npm ci`, `npm test` and `npm run build`. PR #87 CI #726 passed verification, Firestore Emulator regression steps and all 24 Playwright tests. Four of five P2A-01 acceptance bullets are verified; save-error and permission-specific UI verification remain open. No dependency/lockfile changes, Firestore rules, production data or deployment were changed.

---

## 2026-12-04 — Phase 1 verification closeout

- Closed P1-01 through P1-05; all Phase 1 acceptance packages now have automated evidence merged to main.
- PR #67 / CI #644: all 21 backup manifest families, profile/config documents, nested Node values/activity, v2 warning, additive restore and partial retry contract.
- PR #78 / CI #667: clean-account restore, Page association checks, same-ID no-overwrite and repeat-restore idempotency.
- PR #72 / CI #656 and PR #76 / CI #665: Auth lifecycle, profile setup, session restoration, Firestore owner CRUD/list matrix, cross-owner/unauthenticated denial, invalid credential and network failure states.
- PR #77 / CI #666: authenticated Node CRUD, validation, archive/restore, recursive reparent, path invariants, 451-record failure/retry, values/history preservation and cross-owner parent rejection.
- Page lifecycle and shared-record/hierarchy browser/emulator regression passed in PR #49 CI #516, PR #67 CI #644 and PR #72 CI #656.
- PR #81 added an authenticated shared-record Firestore Emulator contract; main CI #679 passed on main a47cd8e.
- PR #83 added a Settings UI regression test proving the legacy v2 incomplete-inventory warning is visible before restore; CI #680 passed.
- Updated phase estimate: Phase 1 100%; remaining focused engineering estimate 28–50 hours for Phases 2–4.
- Verified application baseline at this reconciliation: eefc354c3644024d4429d79f2b2132630fec8582. Main CI #679 and Cloud Smoke #84 passed on a47cd8e; on current main eefc354, main CI #682 verify/lint/test/build passed and browser E2E is running, while Cloud Smoke #85 passed. See CURRENT_VERIFICATION for the evidence.
- All verification used disposable emulator accounts and automated test fixtures. No production user data, Firestore rules, Firebase configuration or deployment was changed.

---

## 2026-12-04 — Task completion reliability (PR #70; CI passed)

- Serialized Task completion/reopen status writes to prevent concurrent status transitions.
- Added visible error handling for completion failures, including a distinct message when the task completes but recurring occurrence creation fails.
- Added authenticated Playwright coverage for completing/reopening a Task and persistence across reloads.
- PR CI #47313103294 passed verify, emulator checks and browser regression. No schema, rules, production data or deployment changes.

---

## 2026-12-04 — Complete task-level phase planning

- Expanded the remaining FocusOS phases into implementation-ready work packages with concrete scenarios, candidate source areas, dependencies and acceptance criteria.
- Added P1-01–P1-05; P2A-01–P2A-05; P2B-01–P2B-03; P2C-01–P2C-05; P2D-01–P2D-03; P3-01–P3-07; and P4-01–P4-05.
- Reconciled task register, phase checklist, project status, verification snapshot, Phase 0 audit handoff and memory against main `edef7b4`.
- Corrected stale Phase 1 estimate/evidence and PR #61 restore status; recorded main CI #623 and Cloud Smoke #74 as passed on planning baseline `edef7b4`.
- Documentation-only: no application source, dependencies, Firebase configuration, Firestore rules/indexes, production data or deployment changed.
- No application tests, lint, build, emulator or browser checks were run in this planning pass.

---

## 2026-12-04 — Backup restore merge and phase-plan reforecast

- PR #61 additive JSON backup restore merged to main as `6f1270d724a5b04e351200c889c56a4d80818e34`.
- Main FocusOS CI #617 and Cloud Smoke #72 passed on the merge commit.
- Reforecast Phase 1 from 75% to 85%; remaining gate is the safe-account recovery rehearsal plus explicit lifecycle/shared-record invariants.
- Reforecast remaining engineering effort from 32–58 to 30–54 focused hours.

No production account was restored and no deployment was performed. The safe-account restore rehearsal remains open.
---

## 2026-12-04 — Remaining-work plan and phase estimates

**Documentation-only update** on `docs/remaining-work-plan-2026-12-04`.

- Reconciled the accelerated plan and phase checklist against main `be29e521d76b8a9ad059aacec275098a3fb3bb30`.
- Recorded phase completion estimates: Phase 0 100%, Phase 1 75%, Phase 2 40%, Phase 3 10%, Phase 4 0%.
- Added dependency-ordered work packages, acceptance gates and a 32–58 focused-hour remaining effort estimate.
- Reconciled current project status, task ordering, verification snapshot and Phase 0 audit handoff.
- Kept PR #61 restore integration/review/CI and safe-account rehearsal explicitly open.

**Scope:** no application source, dependencies, Firebase configuration, Firestore rules/indexes, persisted data, CI workflows or deployment changed. No application tests/lint/build/emulator/browser checks were run in this documentation-only planning pass.

---

## 2026-12-03 — Safe additive JSON backup restore (PR #61)

- Refactored backup serialization into a testable v3 payload builder.
- Added strict version-specific manifest/document-ID validation and a restore preview; legacy v2 backups are supported with a clear partial-inventory warning.
- Added authenticated restore UI with explicit confirmation. Restore creates missing records only; existing records are never overwritten or deleted.
- Restores Node documents and nested values/activity, fixed profile/config documents, and all manifest collections.
- Uses bounded Firestore transactions so a partially completed restore can be retried safely; added fake-Firestore failure/retry and browser idempotence coverage.

**Verification:** pending PR CI. No production account was restored and no deployment was performed.
---

## 2026-12-03 — Timetable write safety and workflow regression coverage (PR #60)

- Timetable activation and daily completion writes now report Firestore failures instead of silently rejecting; pending operations disable duplicate submissions.
- Timetable and completion subscriptions expose read errors to the page.
- Invalid persisted HH:MM values no longer break time formatting or duration validation; malformed entries remain invalid until corrected.
- Added pure timetable validation tests and an authenticated browser flow covering overlap rejection, create, activation exclusivity, daily completion persistence after reload, and edit persistence.

**Verification:** PR #60 merged as `be29e521d76b8a9ad059aacec275098a3fb3bb30`; CI #613 passed install, lint, unit/domain tests, production build, Firestore owner rules, Node/Page emulator checks, and all 19 browser E2E tests. No production data, Firestore rules, or deployment changed.
---

## 2026-12-03 — Node update validation and standard test coverage (PR #59)

- `updateNode` now rejects empty and whitespace-only names before writing, matching the create-time name contract.
- Added a fake-Firestore data-layer regression proving invalid updates do not mutate the stored Node.
- Corrected the stale Node validation namespace assertion and added `scripts/test-nodeValidation.mjs` to `npm test`.
- PR CI #606 passed verify and E2E on the documentation-reconciled implementation head.

**Verification:** PR #59 merged as `7ca9ef5a906d99634aa2d5acabd6251b8ed054a1`; PR CI #606 passed verify and E2E. No production data, schema, rules, or deployment changed.
---

## 2026-12-03 — Calendar recurrence and regional week-start implementation

**Branch:** `feat/calendar-workflows`

- Calendar now expands daily, weekly, monthly, and yearly reminders on matching date keys instead of showing recurring events only on their anchor date.
- Added the yearly recurrence option to the Calendar event editor.
- Connected the saved `weekStartsOn` preference to Calendar's month grid and localized weekday headings; Settings now exposes all seven valid week-start choices.
- Added date-key recurrence contracts, week-grid/preference tests, and browser coverage for recurring events and saved weekday order.

**Verification:** PR #57 merged as `1b43f7adff151bde68c4d25449ba248dd992838c`; PR CI #598 passed verify and E2E (18 browser tests). Post-merge main CI #599 and Cloud Smoke #69 passed. No production data, Firestore rules, or deployment changed.
---

## 2026-12-03 — Phase 1 P0 data protection merged

- PR #54 merged as `622495fe5ea86746a4a56ee100488b0ec5c05611`.
- PR CI #591 passed npm ci, lint, npm test (including migration retry and backup-manifest tests), production build, Firestore owner rules, Node/Page emulator failure-retry checks, and Playwright browser regression.
- Backup now enumerates current/compatibility user collections and key profile/config documents; Node values/activity remain included.
- Legacy migration retries use deterministic source-derived IDs and reuse matching earlier auto-ID imports; source records remain intact.
- Post-merge main CI #592 and Cloud Smoke #67 were queued; final results remain to be confirmed.
---

## 2026-12-03 — Phase 1 data-protection implementation (in progress)

**Branch:** `fix/phase1-data-protection`

- Added an explicit backup manifest for all known user-owned collections and key documents, including legacy Tasks, weight logs, prayer logs, Study/Academics collections, habit metadata, migration markers, profile, preferences, and global Tool defaults.
- Updated JSON export to use the manifest and retain Node values/activity subcollections.
- Changed legacy imports to deterministic source-derived activity IDs, reused matching records created by the older auto-ID importer, and kept source records intact.
- Added fake-Firestore direct-write failure injection and a retry test covering interruption after the first imported row.
- Added an export-manifest test to guard the collection/document inventory.

**Verification:** pending PR CI. No production data migration or deployment performed.
---

## 2026-12-03 — Phase 0 source audit

**Audited:** `main` at `7e78ccc441fdb396e6306a86cca796805c9f82d4`.

- Recorded feature inventory, active routes, Firestore ownership, data API families, and CI/test coverage in `docs/PHASE0_SOURCE_AUDIT.md`.
- Confirmed CI #574 and Cloud Smoke #65 succeeded on the audited SHA; smoke does not prove deployed-source provenance.
- Identified P0 data-protection defects: backup export omits persisted data families; partial legacy migration retries can duplicate activity because writes use auto IDs and completion marker is written only at the end.
- Identified Page navigation default discrepancy (new Pages default to visible, contrary to PRD opt-in behavior).
- Resolved the capability/Node documentation contradiction in favor of the PRD, architecture, module registry, and current Node contract.
- Selected Phase 1 first slice: complete backup export + retry-safe migration writes + failure/retry and export-inventory tests.

**No application code changed in this audit commit.**
---

## 2026-12-03 — Accelerated phased completion plan

**Changed (documentation only):**
- Added `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md` with five outcome-based phases, dependencies, exit gates, and backlog mapping.
- Added `docs/PHASE_EXECUTION_CHECKLIST.md` with actionable acceptance and verification gates.
- Reconciled project status, task ordering, verification snapshot, repository entry points, and agent responsibilities.
- Recorded that PR #49 is merged in main and its Page lifecycle emulator verification is complete on the tested PR head.
- Retired the former 23-package / 128-point portfolio as an execution schedule; historical findings remain for revalidation.

**Not changed:** application source, dependencies, Firestore rules/indexes, persisted data, CI workflows, Firebase configuration, or production deployment.

**Verification:** documentation-only review against main commit `909080056b4290285e3b5fb9293dcea55618f532`. No application test, lint, build, emulator, browser, or deployment command was run.
---

## 2026-11-27 — F-04 Firestore emulator verification

**Added:**
- `scripts/test-pageLifecycle-emulator.mjs`: run the real Page lifecycle data layer against Firebase Auth and Firestore emulators. It covers Page reparent/reorder preservation, legacy `pageId` / `pageIds` associations, a real 400+1 activity detach split, injected batch failure, persisted partial state, retry, and preservation of Nodes and associated records.
- `src/data/pages.js`: an optional `batchFactory` seam for deterministic failure injection. Normal callers continue to use Firestore `writeBatch`.
- `.github/workflows/ci.yml`: run the Page lifecycle emulator test alongside the existing Firestore rules, Node path repair, and browser regression suites.

**Verification:** PR #49 final docs-updated head `19016ca21c51be211e141317957aacb38b715cf1`; FocusOS CI run #516 ([45992427893](https://github.com/mdanasaaq-design/FocusOS/actions/runs/45992427893)) passed both `verify` and `e2e`, including lint (25 warnings, 0 errors), unit tests, production build, Firestore rules, Node path repair emulator, Page lifecycle emulator, and Playwright browser regression tests.

**Scope:** no Firestore rules, indexes, schema, dependencies, migrations, production data, or deployment changes. F-04 verification is complete on the PR head; merge remains pending.

---

## 2026-11-25 — F-04 Page lifecycle recovery and reference-integrity tests

**Added (tests only):**
- `scripts/test-pageLifecycle.mjs`: reference-detachment failure injection for every collection and for Page-document deletion, each followed by a contract-level retry assertion (orchestration only; data-level retry is shown at three representative points in `scripts/test-pageLifecycle-data.mjs`).
- `scripts/test-pageTree.mjs`: Trash retention checks against the default 30-day window, including unreadable timestamps.
- `scripts/test-pageLifecycle-data.mjs` and `scripts/support/`: the real Page and Node data-layer functions run against an in-memory Firestore fixture (shape-tolerant legacy association cases, chunked detach, failed batch commits and retry, Page reparent and reorder with a full-configuration comparison apart from `navigationOrder`, Node reparent, Trash and restore). Checks are tagged `[REQ]` or `[IMPL]`.
- `package.json`: `npm test` also runs `scripts/test-pageLifecycle-data.mjs`.

**Docs:** `docs/PHASE_EXECUTION_CHECKLIST.md`, `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md`, `PROJECT_STATUS.md`, `CURRENT_VERIFICATION.md`.

**Not changed:** application source, Firestore rules and indexes, workflows, dependencies, retention policy, Page lifecycle behavior, data schemas; no migration. F-04 is not marked complete: no emulator-backed F-04 test exists.

**Verification:** see `CURRENT_VERIFICATION.md`. No deployment. Baseline evidence for `c6bd4f0` (F-03 merged; Cloud Smoke run #59 and CI run #507 succeeded, reported) is recorded in `CURRENT_VERIFICATION.md` and `PROJECT_STATUS.md`; Phase 1 stays open for the deployed Hosting SHA and deployed Firestore rules.

---

## 2026-11-24 — Phase 0 documentation reconciliation

**Changed (documentation only):**
- `design.md`: repaired the escaped-newline corruption in the final section, fixed duplicate section numbering (now 1 to 14), merged the conflicting "Page Builder Design" section into "Page Builder UX", corrected the stale Workspace and Configure descriptions, and recorded the Page creation and sidebar-default discrepancies for owner review without changing the intended-behavior text.
- `memory.md`: repaired the escaped-newline corruption in the "Current Builder State" section, updated roles, recorded the CI and Cloud Smoke evidence and the Node 24 standard, and recorded two unresolved items for the owner (capabilities versus Nodes; Page navigation default). Locked decisions are not edited.
- `rules.md`: fixed section numbering (Page Rules is now 6, Collaboration 7, Deployment 8), updated the team responsibilities, replaced "Workspace" with the Pages area, and flagged the capabilities-versus-Nodes conflict for owner clarification.
- `CLAUDE.md`: removed outdated claims (`config/main` "not yet built", `StartCard.jsx`, `data.js` as the only data file, hard-coded local path), updated the architecture map, delivery workflow, Node 24 and test-coverage notes.
- `PROJECT_STATUS.md`: added a verified-status section that records CI run 42239431949 (success), Cloud Smoke run 43860969078 (Chromium installation failure, production website test skipped), PR #21 state, and the F-03 to F-14 backlog with its evidence classes; annotated stale items without deleting history.
- `CURRENT_VERIFICATION.md`: recorded both GitHub runs, the local inspection results, and what remains unverified (deployed Hosting SHA and Firestore rules).

**Not changed:** application code, workflows, dependencies, Firestore rules and indexes, PR #21, `tasks.md`, `docs/PHASE_EXECUTION_CHECKLIST.md`, `docs/DECISIONS.md`. Historical audit findings were not marked resolved, and the F-05 to F-14 backlog is not implemented.

**Verification:** documentation-only; see `CURRENT_VERIFICATION.md`. No deployment.

---

## 2026-11-06 — Phase 2B Node recovery verification

**Added:**
- `scripts/test-nodePathRepair-emulator.mjs` — authenticated Firebase emulator integration test for the actual Node data-layer repair function.
- Failure injection after the first 450 Firestore updates, persisted partial-state verification, and retry verification for the remaining stale Node.
- CI now runs the emulator recovery test and pins both jobs to Ubuntu 24.04 for compatibility with Playwright 1.55.

**Changed:**
- `src/data/nodes.js` — `repairNodePaths` accepts an optional commit adapter, keeping production Firestore batch commits as the default while enabling real emulator-backed failure injection.
- `.github/workflows/ci.yml` — runs the recovery integration test before browser regression tests.

**Verification:**
- Lint, unit tests, production build, Firestore rules, and actual Node path repair failure/retry test passed in CI.
- Full browser regression run after the Ubuntu runner correction is being revalidated.
- No production deployment.

---

## 2026-10-18 — Node path chunk-execution retry coverage (in review)

**Changed:**
- Centralized sequential chunk commits for Node reparent and path-repair writes behind a small injectable executor.
- Added deterministic failure-injection coverage for a successful first chunk, failed second chunk, retry of only the remaining stale path, and preservation of unrelated Node fields.
- Aligned the tracked lockfile's root package version metadata with `package.json` (1.0.0).

**Verification status:** The injected executor test is designed to run through `npm test`; branch CI has not yet been observed. This does not replace actual Firestore emulator failure/retry verification. No deployment is included.

---

## 2026-10-18 — Product UX alignment reconciliation

**Changed:**
- Moved the system clock into the Dashboard header, outside the configurable widget grid.
- Exposed the Calendar selected-day deadlines/events panel with a responsive two-column layout.
- Added optional Task time estimates, required explicit Task priority, and required a Habit reminder time.
- Clarified built-in capability descriptions and restored the durable product UX contract in `PRODUCT_DIRECTION.md`.

**Verification:** Branch CI and emulator-backed browser regression are required before merge. No production deployment is included.

---

## 2026-10-18 — Phase execution evidence reconciliation

**Changed:**
- Reconciled phase checklist, audit, verification, project status, roadmap, memory, and changelog with current main after PR #39 and #40 merged.
- Recorded issue #7 closure and distinguished existing-site smoke from deployment provenance.
- Kept the Firestore partial-write/retry verification gate open and retained stale PRs #21/#8 pending item-level comparison.

**Verification:** Documentation-only update. No application code or deployment changed. CI is the phase test gate for this branch.

---

# 2026-10-18 — Phase 2B: Node path repair and chunked hierarchy writes (in progress)

- Added `rebuildNodePaths`, a pure path reconstruction function that derives cached paths from authoritative `parentId` links and rejects duplicate IDs, missing parents, and cycles.
- Updated Node reparenting to validate and recompute the module tree, write only changed paths in chunks of 450 (below Firestore's 500-write limit), and preserve `parentId` as the source of truth.
- Added idempotent `repairNodePaths(uid, moduleKey)` for reconciling stale cached paths after interrupted multi-batch writes.
- Added pure-domain tests for successful path reconstruction, rejection of corrupt graphs, 450-write chunking, and idempotent retry planning after a simulated partial commit. Data-layer/emulator recovery verification is pending; do not mark Phase 2 complete yet.

---

# 2026-10-18 — Phase 2A: Page-linked record preservation (verified in PR #39)

- Expanded the permanent Page deletion contract to detach Page references from known owner-scoped record families rather than only Nodes and generic activity. The `tasks` collection is checked defensively for forward-compatible records; the current Tool Registry still stores Tasks in generic `activity`.
- Added unit/contract assertions requiring all listed collections to be processed before Page deletion and verifying that a detachment failure aborts Page-document deletion.
- Added an emulator-backed E2E that seeds records across all known collections and verifies records, surviving Page associations, Node history, Node values, and a surviving Page remain after deletion. CI verification of the final PR head is pending; partial-write retry/reconciliation remains unverified.

---

# 2026-10-18 — Phase 0 merged; Phase 1 baseline inspection

- Merged documentation-only audit and phase plan through PR #36 as `a0496ae27bac65c28e93d850489feeba05a66240`.
- On the resulting `main` commit, CI run [39115347759](https://github.com/mdanasaaq-design/FocusOS/actions/runs/39115347759) passed both verification and emulator-backed E2E jobs. Cloud smoke [39115347777](https://github.com/mdanasaaq-design/FocusOS/actions/runs/39115347777) passed its deployed-website smoke test.
- Confirmed workflow boundary: `production-smoke.yml` builds current source and runs Playwright against the existing Hosting URL, but does not deploy. Therefore the live deployed SHA and deployed Firestore rules remain unverified.
- No application source changes or deployment in this documentation update.

---

# 2026-10-18 — Comprehensive audit and phased plan (documentation only)

**Added:**
- `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md` — consolidated findings register, status/evidence distinctions, priorities, dependencies, and Phase 0–9 execution plan.
- `docs/PHASE_EXECUTION_CHECKLIST.md` — actionable phase gates covering release provenance, data integrity, tool/record architecture, functional workflows, dates/preferences, accessibility, migration, and release sign-off.

**Updated:**
- `PROJECT_STATUS.md`, `tasks.md`, `CURRENT_VERIFICATION.md`, `memory.md`, and `docs/DECISIONS.md` to point to the consolidated plan and accurately state the audited baseline.

**Audit baseline:** main `2818f03c45384e9fe2e97e92e4a4c265098470d3`; CI run [38890113167](https://github.com/mdanasaaq-design/FocusOS/actions/runs/38890113167) passed. The current main revision is not confirmed deployed. No application source was changed, and no build, test run, or deployment was initiated by this planning pass.

---

# 2026-10-16 — Page deletion reference safety

## Data integrity
- Permanent Page-subtree deletion now detaches only the deleted Page IDs from the `nodes`, `activity`, and specialist `tasks` collections before deleting Page documents.
- Specialist Task records are preserved, including stable IDs and associations to any surviving Pages.
- Updated the Page-lifecycle contract test to assert all three detach operations occur before Page-document deletion.
- Replaced a stale Page E2E capability-checkbox flow with the current Tool View placement workflow so the regression test validates the architecture the app now uses.

## Verification
- [PR #33 CI](https://github.com/mdanasaaq-design/FocusOS/actions/runs/38887992252) passed lint, tests, production build, Firestore owner-only rules, and emulator-backed Playwright regression tests.
- No Firebase Hosting deployment was performed; see `CURRENT_VERIFICATION.md` for the deployment boundary.

---

# 2026-10-16 — Repository rules and documentation alignment

## Documentation and workflow
- Added `AGENTS.md` with repository-wide working rules, documentation update triggers, data-safety constraints, verification expectations, and completion-reporting standards.
- Added `docs/DECISIONS.md` to record durable product and architecture decisions without replacing the source-of-truth documents.
- Updated `README.md` to identify the documentation set and its responsibilities.
- Aligned `design.md` navigation with the fixed system areas: Dashboard, Pages, Calendar, and Settings; Tools remain a separate launcher.
- Reconciled `prd.md`, `architecture.md`, `memory.md`, `rules.md`, `CLAUDE.md`, and `PROJECT_STATUS.md` with the active repository, Firebase project, distinct Page/Node models, and fixed navigation areas.
- Recorded the fixed navigation and separate tool-launcher decision in `docs/DECISIONS.md`.
- Updated `CURRENT_VERIFICATION.md` with the observed PR #33 CI failure and explicit verification limitations.

## Verification
- Documentation-only change set; application tests and production build were not run as part of this documentation pass.
- No application code was changed and no deployment was performed.
- See `CURRENT_VERIFICATION.md` and the documentation-governance pull request for current status.

---

# 2026-10-06 — FocusOS project synchronization

## Documentation
- Synchronized the project identity across the repository: **FocusOS** is the canonical product name.
- Corrected the project status environment reference to the active GitHub repository `mdanasaaq-design/FocusOS` and Firebase project `focusos-7cd08`.
- Updated README, project status and verification records to describe the current Universal Node / Pages / Capabilities architecture.
- Recorded the current dashboard contract: greeting above the grid, greeting lines separated, dashboard customization in Settings, and configured clock formatting.
- Kept historical audit/changelog material intact rather than rewriting history.

## Dashboard/UI
- Confirmed in the current implementation that the greeting is outside the dashboard grid.
- Confirmed that the greeting prefix and time-based greeting are separate lines.
- Confirmed that the Dashboard grid is non-editable from the Dashboard itself.
- Confirmed dashboard customization is exposed through Settings.
- Confirmed the live clock uses configured 12/24-hour formatting and two-digit seconds when enabled.

## Runtime cleanup
- Repaired a literal escaped newline accidentally left at the end of `src/components/LiveClock.jsx`. This was source corruption, not intended application text.

## Verification status
- Latest reported `npm run lint`: 0 errors, warnings remain.
- Latest reported `npm test`: PASS.
- Latest reported `npm run build`: PASS.
- Existing Firebase Hosting deployment was successful; a fresh production smoke test is still required after the current synchronization.

# 2026-10-05 — Functional stabilization pass

**Additional runtime/control fixes:**

- Exposed `/settings/configuration` as the active Settings screen and kept `/settings/legacy` as a compatibility redirect.

- Legacy `/settings/legacy` now redirects to the active `/settings/configuration` route instead of rendering a duplicate Settings surface.
- Removed obsolete `?node=` selection handling from Settings after Node Detail navigation was moved to the Pages Builder.
- Pomodoro now sees both current universal `core` nodes and legacy `study` nodes, preserving existing links while supporting the current architecture.
- Renamed the shared dashboard `StatCard` component from the accidental `StartCard.jsx` filename to `StatCard.jsx` and removed the duplicate/misnamed file.
- CI caught and the pass repaired an invalid Unicode escape introduced in `Pages.jsx` before tests/build could run.



**Implementation pass — targeted runtime/control fixes.**

- Replaced the legacy Workspace.jsx Page Builder module with Pages.jsx; /workspace remains only as a compatibility redirect.
- Fixed the Page Builder's missing capability-toggle handler.
- Removed Page Builder presets that exposed unsupported legacy capabilities; retained focused presets backed by implemented runtimes.
- Moved active Settings configuration to /settings/configuration; the old /settings/legacy URL now redirects for compatibility.
- Fixed Node Detail → Configure page navigation to open the owning Page Builder.
- Fixed Dashboard Builder Node capability selection so the Add Node widget action can actually become enabled.
- Added widget removal to Dashboard Builder so duplicated/unwanted widgets can be removed.
- Restricted Node dashboard bindings to capabilities actually attached to the selected Node.
- Fixed legacy Workspace node redirects to preserve the node ID, and changed the legacy Settings route to redirect into current configuration.

# 2026-10-05 — Product/code reconciliation and functional audit

**Documentation pass only — no implementation build changes were made in this pass.**

- Reviewed all 18 Markdown files in the repository.
- Compared the active product documents with the current source tree.
- Confirmed the current direction as Pages → Nodes → Capabilities → Activity/History → Dashboard → Configuration.
- Identified legacy Workspace routes/components as unresolved cleanup debt.
- Identified the need for a complete interactive-control audit because source inspection alone does not prove that every button/function works.
- Reconciled active roadmap/status documents with the current implementation.
- Kept historical audit documents intact as evidence rather than rewriting their findings.
- Deferred code changes, dependency fixes, builds and deployment until the documentation/product contract is stable.

# FocusOS 1.0 Quality Consolidation — 2026-10-04

- Corrected the default Islamic greeting to “Assalamualaikum warahmatullahi wabarakatuhu”.
- Made the default dashboard clock 24-hour with leading-zero time formatting while preserving user-configurable 12-hour mode.
- Removed legacy Greeting/Clock dashboard widgets from the widget registry/default layout; the greeting and live clock remain dedicated dashboard header elements.
- Added automated preference tests covering normalization, RTL language behavior, greeting selection, and exact clock formatting.
- Expanded the standard test command so preference contracts run with the existing core/planning suite.
- Updated the project version to 1.0.0 and reconciled project-status/environment documentation with the FocusOS repository and Firebase project.
- GitHub CI verified lint, tests, and production build successfully on the resulting main commit.

## 2026-10-04 — Stabilization: timezone, activity query, and backup integrity

**Changed:**
- Page capability runtime now uses the configured FocusOS timezone consistently for activity dates, recurring task dates, habit calculations, and analytics.
- Page field-value fallback lookup now uses the configured timezone's current day.
- Page activity subscriptions filter by `pageId` in Firestore instead of downloading the user's full activity collection and filtering only in the browser.
- Added the Firestore composite index required for Page activity queries by `pageId` and `date`.
- Restored the expanded FocusOS backup export covering profile, Pages, activity, Nodes and nested Node history, capabilities, reminders, timetables, habits, legacy specialist records, and config.
- Repaired accidental literal `\\n` source corruption discovered during stabilization review.

**Verification note:** source was reviewed through GitHub after each repair. Local lint/tests/build and Firebase deployment remain pending from the user's local checkout.

## 2026-10-04 — Page-aware Calendar upgrade

**Changed:**
- Calendar now supports filtering reminders by active Page.
- Day, week, month, year, and agenda views all respect the selected Page filter.
- Page-bound reminders now surface the Page name in Calendar detail views.
- The filter excludes archived and trashed Pages from selectable destinations.

**Verification note:** committed through GitHub. Local lint/tests/build and live Firebase verification remain required before deployment.

## 2026-10-04 — Planning and backup integrity upgrade

**Changed:**
- `src/data/planning.js` now defines both period start and period end boundaries.
- Daily, weekly, and monthly target checks now require a date to fall inside the complete target period instead of only being after its start.
- `src/data/export.js` now includes each Node's `values` and Node `activity` subcollections in the portable JSON backup.
- Backup schema version increased from 1 to 2 to reflect the additional Node history.

**Verification note:** changes were committed through GitHub. Local lint/tests/build and live Firestore verification still need to be run from the user's local FocusOS checkout.

## 2026-10-03 — GPT audit implementation follow-through

**Changed:**
- Page permanent deletion now removes nested Node `activity` and `values` records as well as Page activity, Nodes, descendants, and Page documents; destructive writes remain bounded to avoid oversized Firestore batches.
- Updated architecture/status documentation to reflect the implemented generic Node data layer and the audit verification state.
- Preserved legacy specialist data and surfaces while the generic Page/capability architecture continues to mature.

**Verification:**
- Local branch verification after pull: `npm run lint` — 0 errors, 13 warnings.
- `npm run build` — successful; only the existing Vite chunk-size warning remains.

**Known follow-up:** Firestore integration/emulator coverage is still not present, and 30-day trash purge remains app-triggered rather than server-scheduled.

# CHANGELOG.md

## 2026-10-02 — Page capability runtime implementation

Implemented the first real capability runtime layer so user-created Pages can function as application areas rather than static configuration shells.

**Added:**
- `src/data/capabilityActivity.js` — shared Firestore activity/history records scoped to the owner.
- `src/components/PageCapabilityRuntime.jsx` — live runtimes for Tasks, Focus Sessions, Time Tracking, Habits, Routines, Workouts, Measurements, Goals, and Analytics.

**Changed:**
- `src/modules/capabilities.js` — expanded the reusable capability catalog and retained old specialist keys as legacy aliases.
- `src/pages/UserPage.jsx` — renders live capability runtimes on configured Pages.
- `src/components/Sidebar.jsx` — now respects the Page's explicit `showInNavigation` setting.
- `tasks.md` — recorded implemented runtime scope and remaining verification/migration work.

**Data safety:** capability activity is additive under `users/{uid}/activity/{activityId}`; existing specialist collections and routes were not deleted or silently migrated.

**Verification limitation:** this environment cannot reach GitHub/Firebase from a local shell, so `npm run lint`, `npm run build`, and live Firestore smoke tests still need to be run from an environment with repository/runtime access. No passing result is claimed for those checks.

---


## 2026-10-02 — Specialist app benchmark integrated into FocusOS roadmap

Reviewed current Pomodoro, habit, time-tracking, productivity, and fitness app patterns and translated the useful primitives into the existing Page + Capability architecture.

**Added:**
- APP_BENCHMARK.md documenting the benchmark, source patterns, FocusOS interpretation, current gaps, and migration priority.

**Updated:**
- prd.md — added benchmark-derived capability design and capability quality requirements.
- architecture.md — added shared capability composition patterns and legacy specialist-surface migration rules.
- tasks.md — added capability contracts, legacy migration work, and end-to-end composition verification tasks.

**Key decision:** Pomodoro, Habits, Exercise, Tasks, Timetables, and Study/Work should evolve toward Page-bound capabilities rather than becoming additional permanent system modules. Existing user data must be preserved and migrations must be explicit and non-destructive.

---

Reverse chronological. Every session adds one entry when it finishes a
unit of work. Keep entries factual: what changed, what files, why (if not
obvious).

---

## 2026-09-03 — Phase 1: Generic Node Data Layer (`src/data/nodes.js`)

Temporary takeover: Account 1 (the assigned implementer) hit its usage
limit before starting this work. This session inspected the actual
repository state first (confirmed via `git fetch`/`git log` — found
`src/data/` did not exist yet, so this was greenfield, not a partial-work
continuation), then implemented Phase 1 from scratch against the
already-locked architecture and the already-tested
`domain/nodeTree.js`/`domain/progress.js` contracts.

**Added:**
- `src/data/nodes.js` — Firestore CRUD for `nodes`/`nodes/{id}/values/{date}`.
  Full function list: `addNode`, `getNode`, `updateNode`, `archiveNode`,
  `deleteNode`, `getNodes`, `subscribeNodes`, `rootNodes`, `reparentNode`,
  `setNodeValue`, `getNodeValue`, `subscribeNodeValue`,
  `getNodeValueRange`. Validates `moduleKey` and `tracking.type` on every
  write; `reparentNode` uses `domain/nodeTree.js`'s `wouldCreateCycle` and
  `computeDescendantPathUpdates` rather than reimplementing hierarchy
  logic; a node's `moduleKey` is validated to match its parent's on both
  create and re-parent; archiving never touches historical
  `values/{date}` documents.
- `src/data/nodeValidation.js` — the `moduleKey`/`tracking` validation
  logic, deliberately split out of `nodes.js` into its own Firebase-free
  file so it can be unit-tested with plain `node` (`nodes.js` itself
  transitively imports `lib/firebase.js`, which reads Vite's
  `import.meta.env` and throws immediately outside a Vite build — this
  is why `lib/data.js` has never had direct unit tests either, and why
  this split was necessary rather than optional).
- `scripts/test-nodeValidation.mjs` — 19 assertions covering moduleKey
  validation (including the specific case of a nav-only key like
  `"pomodoro"` correctly being rejected as an invalid node `moduleKey`),
  all 7 tracking types, tracking normalization/defaults (including the
  `target: 0` edge case — falsy but valid, must not be nulled), and node
  name validation. All passing.

**Changed:**
- `src/modules/registry.js` — added an `isNodeModule` flag to `MODULES`
  entries (`study` is the only one currently `true`) and derived
  `NODE_MODULE_KEYS`/`isValidNodeModuleKey()` from it, rather than
  creating a second, separate module-key list. This was a deliberate,
  minimal resolution to a real conflict: the task instructions said to
  use `registry.js` as "the source of truth for valid module keys," but
  `registry.js`'s existing `MODULES` list is the broader nav-capability
  set (includes `pomodoro`, `tasks`, `settings`, etc.) — using it
  unmodified would have let a node be created with an invalid
  `moduleKey` like `"pomodoro"`, exactly the conflation the architecture
  was designed to prevent (see this file's 2026-09-03 "Architecture
  foundation" entry and `CLAUDE.md`). Tagging the existing list rather
  than adding a parallel one keeps a single source of truth while fixing
  the scoping.

**Explicitly NOT touched:** `App.jsx`, `Sidebar.jsx`, `Dashboard.jsx`,
`Study.jsx`, `Pomodoro.jsx`, `Exercise.jsx`, `Tasks.jsx`, `config/main`
(doesn't exist yet), `firestore.rules` (unnecessary — the existing
wildcard rule already covers `nodes` and its subcollection), any
migration/import logic, any UI wiring of the module registry. No node UI
was built — this is data-layer only, per explicit instruction to stop
before Phase 2.

**Known test gap, recorded honestly rather than glossed over:**
`nodes.js`'s actual Firestore calls (the CRUD itself) were NOT run
against a live or emulated Firestore — no test framework or emulator is
set up in this environment. Verified instead by: syntax check
(`node --check`), a temporary/reverted forced import into `main.jsx` to
confirm Vite's real build pipeline resolves the entire import chain with
zero errors (module count went 1857 → 1862 and back cleanly), and code
review against the already-tested `nodeTree.js`/`progress.js` it
delegates to. The genuinely pure, extractable logic (validation) IS unit
tested. Recommended next step, before building UI on this: a real
Firestore emulator or scratch-project integration check.

**Verification performed:** `npm run build` — 0 errors.
`npx oxlint src/ scripts/` — 0 errors, 4 warnings, identical set to the
prior session's baseline (2 pre-existing in `Study.jsx`, 1 in
`Login.jsx`, 1 in `auth.jsx` — none introduced by this session's
changes). `node scripts/test-nodeTree.mjs` — all passing, unchanged file.
`node scripts/test-progress.mjs` — all passing, unchanged file.
`node scripts/test-nodeValidation.mjs` — all passing, new file, 19
assertions.

**Files touched:** 3 new (`src/data/nodes.js`, `src/data/nodeValidation.js`,
`scripts/test-nodeValidation.mjs`), 1 modified
(`src/modules/registry.js`), plus `PROJECT_STATUS.md` and this file.

**Git status:** this session does not have push access to GitHub (same
limitation as the 2026-09-02 documentation-sync session) — the
`git commit`/`git push` requested in the task instructions could not be
performed. All changes are staged and verified locally; see the handed-off
files/patch for the user to apply and push themselves.

---

## 2026-09-03 — Architecture foundation: generic nodes, disabled auto-migration, corrected CLAUDE.md

FocusOS's product direction was formally revised: from a fixed
student-productivity app to a customizable personal operating system
(hybrid architecture — generic `nodes` hierarchy for genuinely
tree-shaped domains, feature-specific collections for everything else,
a thin configuration layer, a closed module registry). This followed a
multi-round design process and an audit of commit `99fb1ca`, which had
built Study/Work as a fixed `studyPrograms → studySubjects →
studyContents` schema with an automatic, unconditional migration from
`subjects` — both against the newly-approved architecture, though not
through any fault of whoever built `99fb1ca`: `CLAUDE.md` still
documented the old fixed-schema assumption at the time, so `99fb1ca`
was internally consistent with the documentation it had. This session
corrects that documentation gap and lays the tested foundation for the
rebuild — it does not itself rebuild Study/Work, Pomodoro, or the
Dashboard.

**Changed:**
- `src/App.jsx` — removed the unconditional `migrateAcademicsToStudy()`
  call from `Gate`'s login-time `useEffect`. Import statement updated
  accordingly.
- `src/lib/data.js` — the migration function itself renamed to
  `migrateAcademicsToStudy_DISABLED_DO_NOT_CALL` and given an extensive
  comment explaining why it was disabled and what a correct future
  replacement must look like (explicit, opt-in, non-destructive,
  no hardcoded labels). Function body otherwise unchanged — kept only
  as a reference, not deleted, per "keep rollback paths" principle.
- `CLAUDE.md` — corrected throughout: product framing ("What this
  project is"), the stale "Study Program → Subject → Content" rule
  replaced with the actual locked generic-node architecture, new
  sections added ("Generic node system", "Module registry &
  configuration", "Frontend layering"), architecture map and Firestore
  data model sections updated to match the real current repository
  (including the now-superseded `studyPrograms`/etc. collections and
  the planned `nodes`/`config` collections), testing discipline section
  updated to reference the new `scripts/` test files.

**Added:**
- `src/domain/progress.js` — pure, zero-Firebase/React generic progress
  calculation contract (`calculateLeafProgress`,
  `aggregateChildrenProgress`, `computeNodeProgress`), matching the
  approved 7 tracking types with "average" as the only aggregation mode
  (weighted/sum/any-all deliberately not implemented — no approved
  requirement for them yet).
- `src/domain/nodeTree.js` — pure hierarchy/path contract
  (`computeNodePath`, `computeDescendantPathUpdates`, `childrenOf`,
  `hasAncestor`, `wouldCreateCycle`). `path` is ancestors-only, excludes
  self, always derived from `parentId` — never a separate source of
  truth.
- `src/modules/registry.js` — the closed, FocusOS-controlled list of
  toggleable capabilities (`MODULES`) plus `isModuleEnabled()`, with a
  safe-default rule (missing config = visible). Explicitly documented as
  a *different* closed set from a node's `moduleKey` field, to prevent
  the two concepts being conflated in future work.
- `scripts/test-progress.mjs`, `scripts/test-nodeTree.mjs` — plain
  `node`-runnable verification, following the project's existing
  testing convention (no framework installed). 41 assertions total,
  all passing. Run with `node scripts/test-progress.mjs` /
  `node scripts/test-nodeTree.mjs`.

**Explicitly NOT changed this session** (see `PROJECT_STATUS.md`'s "Next
Task" for what happens to these next): `Study.jsx`, `Pomodoro.jsx`,
`Exercise.jsx`, `Dashboard.jsx`, `Sidebar.jsx`, `Tasks.jsx`,
`studyPrograms`/`studySubjects`/`studyContents` collections and their
data, `subjects` collection, `firestore.rules` (already correct — the
existing wildcard rule already covers `nodes` and `config` with no
changes needed).

**Verification performed:** `npm run build` (0 errors — note: a
pre-existing, unrelated `Logo.jsx`/`logo.jsx` casing issue, tracked in
`PROJECT_STATUS.md`'s Known Issues, was worked around locally with an
untracked file for verification purposes only, not part of this
commit), `npx oxlint src/` (0 errors, 4 warnings — 2 pre-existing/known,
2 pre-existing in `Study.jsx` unrelated to this session's changes,
confirmed by checking the same file at the prior commit), both new test
scripts passing (41/41 assertions).

**Files touched:** 2 modified (`src/App.jsx`, `src/lib/data.js`), 3 new
source files (`src/domain/progress.js`, `src/domain/nodeTree.js`,
`src/modules/registry.js`), 2 new test scripts, plus `CLAUDE.md`,
`PROJECT_STATUS.md`, this file.

---

## Retroactive entry — Study/Pomodoro/Exercise (commit `99fb1ca`)

**Note:** No changelog entry existed for this commit prior to this
session. Reconstructed from reading the actual code and `git diff
aa2c7b7 99fb1ca`, not from a session log.

**Added:**
- `src/lib/study.js` — `CONTENT_TYPES` (hardcoded enum: lecture, video,
  book, chapter, notes, pyq, assignment, custom), `contentStatus()`,
  `contentPercent()` (both correctly derive status from actual progress
  rather than a separate stored field — good pattern, worth keeping
  conceptually even though the surrounding schema is being replaced),
  `formatHMS()`/`hmsToSeconds()`/`secondsToHms()` time helpers.
- `src/pages/Study.jsx` — Program → Subject → Content UI: breadcrumb
  nav, add/edit modals, a duration-based progress editor for
  duration-tracked content.
- `src/pages/Pomodoro.jsx` — 25/5 and 50/10 presets, custom preset,
  start/pause/reset timer, optional linking to a Study program/subject,
  sessions logged on focus-phase completion.
- `src/pages/Exercise.jsx` — height (stored on profile), daily weight
  log, daily exercise log with sets/reps/duration, today/history views.
- `src/lib/data.js` — `addStudyProgram`/`Subject`/`Content` + update/
  delete variants; `migrateAcademicsToStudy()` (see the 2026-09-03 entry
  above for why this was disabled); `addPomodoroSession`,
  `subscribePomodoroSessions`; `addExerciseLog`/`update`/`delete`,
  `setWeightLog`/`subscribeWeightLogs`.

**Changed:**
- `src/App.jsx` — added `/study`, `/pomodoro`, `/exercise` routes;
  removed `/tasks` route; added the (since-removed) automatic migration
  call.
- `src/components/Sidebar.jsx` — added Study/Pomodoro/Exercise nav
  links, removed Tasks nav link.
- `src/pages/Dashboard.jsx` — replaced the Tasks stat card with
  Pomodoro-today and Exercise-today cards.

**Firestore:** new collections `studyPrograms`, `studySubjects`,
`studyContents`, `pomodoroSessions`, `exerciseLogs`, `weightLogs`, plus
`meta/studyMigrated` (migration guard flag). `tasks` collection and its
CRUD functions in `data.js` were **not** touched — confirmed intact by
diff, only the route/nav were removed.

**Superseded 2026-09-03:** the Study data model (`studyPrograms`/etc.)
and the automatic migration are being replaced — see the entry above and
`PROJECT_STATUS.md`'s "Next Task". Pomodoro, Exercise, and the Dashboard
card swap are being kept as-is architecturally sound.

---

## 2026-09-02 — Process: documentation sync (PROJECT_STATUS.md, CHANGELOG.md)

A repository inspection found that `PROJECT_STATUS.md` and this
changelog had drifted significantly out of date: Batch 4 (Timetable) was
still listed as "Next Task" and Batch 5 wasn't mentioned at all, while
the actual code in `src/` shows both are implemented. This session
updated `PROJECT_STATUS.md` and added the four retroactive entries below
(Batch 4, 5A, 5B, 5C) based on reading the current code. No application
code, Firebase config, or Firestore rules were changed.

**Files touched:** 2 (`PROJECT_STATUS.md`, `CHANGELOG.md`), both edited,
no code changes.

---

## Retroactive entry — Batch 4: Timetable system

**Note:** No changelog entry existed for this batch prior to this sync.
Original implementation date is unknown. Details below are reconstructed
from reading the current code on 2026-09-02, not from a session log.

**Added (per current code):**
- `src/lib/timetable.js` — `timeToMinutes()`, `formatTime12()`,
  `formatDuration()`, `entryDuration()` (derives duration from from/to,
  never stored), `validateEntries()` (detects overlaps, computes
  scheduled/unscheduled/conflict minutes out of a 24h day)
- `src/components/TimePicker.jsx` — hour/minute/AM-PM picker used in the
  timetable editor
- `src/pages/Timetables.jsx` — timetable list, create/edit modal with
  row-based entry editor, active-timetable toggle, today's checklist for
  the active timetable

**Changed (per current code):**
- `src/lib/data.js` — `addTimetable`, `updateTimetable`, `deleteTimetable`,
  `setActiveTimetable` (batch-writes so only one timetable is ever
  active), `setTimetableCompletion`, `subscribeTimetableCompletions`
- `src/App.jsx` — `/timetables` route wired to the real page
- `src/pages/Dashboard.jsx` — added a "Timetable Follow" stat card reading
  from the active timetable + today's completions

**Firestore:** new collections `users/{uid}/timetables/{id}` and
`users/{uid}/timetableCompletions/{date}`, confirmed live in
`src/lib/data.js`.

---

## Retroactive entry — Batch 5A: FocusOS rebrand + Home/Dashboard redesign

**Note:** No changelog entry existed for this batch prior to this sync.
Original implementation date is unknown. Details below are reconstructed
from reading the current code on 2026-09-02.

**Changed (per current code):**
- `src/components/Sidebar.jsx` — header text changed to "FocusOS"
- `src/pages/Dashboard.jsx` — rebuilt around a `StatCard` grid (Habits,
  Timetable Follow, Tasks, Namaz), replacing whatever the prior dashboard
  layout was
- `src/components/StartCard.jsx` — new component (exports `StatCard`);
  filename does not match the exported name

**Added (per current code):**
- Namaz (5 daily prayers) tracking: `PRAYERS` constant and
  `setPrayerLog()` / `subscribePrayerLogs()` in `src/lib/data.js`, new
  `users/{uid}/prayerLogs/{date}` collection, inline prayer-toggle UI on
  the Dashboard

This collection and feature were not previously documented in
CLAUDE.md's Firestore data model section — flagged for that file to be
updated separately (out of scope for this documentation-sync session,
which touches only PROJECT_STATUS.md and CHANGELOG.md).

---

## Retroactive entry — Batch 5B: Calendar compaction

**Note:** No changelog entry existed for this batch prior to this sync,
and no prior version of `Calendar.jsx` was available for comparison.
This entry records the current state only — it cannot describe what
specifically changed or when.

**Observed in current code (`src/pages/Calendar.jsx`):**
- Compact month-grid cell sizing and small type scale for day numbers
- Two-column layout combining the month grid with a side panel (selected
  day detail + "Upcoming" reminders list)

---

## Retroactive entry — Batch 5C: Timetable UX

**Note:** No changelog entry existed for this batch prior to this sync.
This entry records the current state only, reconstructed from code.

**Observed in current code:**
- `src/components/TimePicker.jsx` — dedicated hour/minute/AM-PM picker
  used in place of raw `<input type="time">` fields in the timetable
  editor
- `src/pages/Timetables.jsx` — segmented progress bar showing scheduled /
  conflict minutes, plus inline "Schedule Conflict" and "End time must be
  after start time" warnings, driven by `validateEntries()` from
  `src/lib/timetable.js`

---

## 2026-08-29 — Process: multi-session collaboration setup

Created `CLAUDE.md`, `PROJECT_STATUS.md`, `CHANGELOG.md` to allow
development to continue across multiple Claude sessions/accounts
sequentially without losing context. See CLAUDE.md for the protocol.

No code changes.

---

## 2026-08-29 — Logo / branding

**Added:**
- `src/components/Logo.jsx` — geometric "A" monogram SVG (brass strokes,
  teal accent dot), matches the existing progress-ring visual language

**Changed:**
- `public/favicon.svg` — replaced default Vite placeholder with the new mark
- `src/components/Sidebar.jsx` — logo added to header; header layout fixed
  to stack vertically when collapsed (was previously going to overflow the
  64px collapsed width)
- `src/pages/ProfileSetup.jsx` — logo added above welcome heading
- `src/pages/Login.jsx` — logo added; also removed leftover old
  "Command Center" title and "Discipline today, freedom tomorrow" tagline
  that should have been updated in the Batch 1 rename but was missed

**Files touched:** 5 (1 new, 4 edited)

**Note added 2026-09-02:** the committed file is actually
`src/components/logo.jsx` (lowercase), not `Logo.jsx` as recorded here —
see Known Issues in PROJECT_STATUS.md.

---

## 2026-08-29 — Repo/folder cleanup (process, no feature work)

Local project had accumulated multiple disconnected duplicate folders
(zip extractions landing as `anas-command-center (2)`, `-batch1`,
`-batch2` etc. in Downloads) after several rounds of zip handoffs. Root
causes identified:
1. Windows auto-renaming folders on duplicate zip extraction
2. An earlier `git push` had silently failed due to missing GitHub
   authentication — the "empty repo" scare was actually the *first*
   successful push, not data loss

Resolved by: deleting all duplicate folders, deleting and recreating the
GitHub repo for a clean baseline, moving the working folder to
`C:\Users\rexy2\anas-os` (out of Downloads), re-initializing git there,
and pushing a fresh baseline commit.

**Lesson for future sessions:** never hand off full-project zips for
incremental work — file-by-file diffs only (now codified in CLAUDE.md's
File Handoff Rule).

---

## 2026-08-29 — Batch 3: Reminders + Recurrence

**Added:**
- `src/lib/reminders.js` — `occursOnDate()`, `nextOccurrence()`,
  `REMINDER_TYPES`, `REPEAT_OPTIONS`. Recurrence computed on the fly from
  a single anchor date + repeat rule, never expanded into duplicate
  Firestore documents.

**Changed:**
- `src/lib/data.js` — added `addReminder`, `updateReminder`, `deleteReminder`
- `src/pages/Calendar.jsx` — full rebuild: reminder CRUD modal, colored
  day-markers for occurrences, click-day side panel, "Upcoming" list
- `src/pages/Dashboard.jsx` — added "Upcoming Reminders" card

**Firestore:** new collection `users/{uid}/reminders/{id}`. No rules
changes needed (existing wildcard rule already covers it).

**Verification:** recurrence logic tested with 5 scripted scenarios
(yearly birthday, monthly payment, weekly, past non-repeating x2) before
shipping — all correct. Hijri conversion (from Batch 2) also spot-checked
against a published reference date.

**Files touched:** 4 (1 new, 3 edited)

---

## 2026-08-29 — Batch 2: Calendar

**Added:**
- `src/pages/Calendar.jsx` — Gregorian month grid, Hijri date under every
  cell, month navigation, today highlighted

**Changed:**
- `src/lib/dates.js` — added `getMonthGrid()`, `isSameDay()`
- `src/App.jsx` — `/calendar` route wired to real page

**Files touched:** 3 (1 new, 2 edited)

---

## 2026-08-29 — Batch 1: Profile, Home rebuild, Collapsible Sidebar

**Added:**
- `src/pages/ProfileSetup.jsx` — first-login name capture
- `src/pages/Settings.jsx` — name + Hijri adjustment editing
- `src/pages/ComingSoon.jsx` — placeholder for unbuilt routes
- `src/components/LiveClock.jsx` — 12-hour live clock
- `src/lib/hijri.js` — Gregorian<->Hijri conversion (tabular/civil algorithm)

**Changed:**
- `src/lib/data.js` — added `getProfile`, `subscribeProfile`, `setProfile`
- `src/components/Sidebar.jsx` — full rebuild: collapsible, icon-only mode,
  mobile drawer, old tagline/branding removed, new nav links added
- `src/components/Layout.jsx` — mobile top padding for fixed menu button
- `src/pages/Dashboard.jsx` — dynamic greeting, live clock, Hijri date line
- `src/App.jsx` — profile-existence gate added; new routes for
  calendar/timetables/study/settings (placeholders at this point)

**Firestore:** new doc `users/{uid}/profile/main`. No rules changes
needed.

**Packages added:** `lucide-react`

**Files touched:** 9 (5 new, 4 edited)

---

## 2026-08-25 — Phase 1: Initial build

Full initial application built: React + Vite + Tailwind + Firebase
(Auth + Firestore + Hosting). Command Center dashboard, Academics
(Subjects/Units/Notes with Backlog/Sem5 tagging), Tasks (categorized,
history), Habits (30-day grid, streaks). Firestore security rules
established (per-uid isolation). Deployed to Firebase Hosting, connected
to GitHub.

**Design system established:** deep charcoal-ink base, brass/gold accent,
teal (on-track), clay/terracotta (urgent), Source Serif 4 for headings.

This is the foundational commit all subsequent batches build on.


## 2026-10-04 — Sidebar navigation/search polish + project contract sync

**Changed:**
- Sidebar now excludes archived/trashed Pages from navigation.
- Page navigation respects the saved `navigationOrder` and falls back to name ordering for ties.
- Page search now preserves matching descendants and their visible ancestors instead of hiding a match because its parent did not match the search text.
- Project instructions were synchronized with the current FocusOS Firebase project, live Hosting URL, GitHub repository, local path, configurable Dashboard, and active `config/main` / generic-node architecture.

**Verification note:** changes were reviewed against the committed source through GitHub. Local `npm run lint`, tests, build, and Firebase deployment still need to be run from the user's local FocusOS checkout before these changes are considered production-verified.


## 2026-10-04 — Page Builder safety upgrade

**Changed:**
- Page Builder now detects unsaved configuration changes.
- Switching Pages prompts before discarding unsaved edits.
- Browser/tab navigation warns when a Page has unsaved changes.
- Save state now distinguishes a dirty Page from an already-saved Page.


## 2026-10-04 — Page runtime performance upgrade

**Changed:**
- Page capability runtime activity subscriptions are now bounded to the most recent 30 days.
- Full Page History remains available separately, while live capability tools avoid loading unbounded historical activity.
- This reduces unnecessary client-side activity processing as a Page's history grows.

- Added AUD-108 after tracing Page runtime field hydration: any Page snapshot replaces local field values, so an unrelated metadata/config update from another tab can silently discard an unsaved field draft. Added a two-tab dirty-state regression requirement for Phase 7.

- AUD-109 was withdrawn as a duplicate of AUD-086 after merging the onboarding/Settings primary-Hijri selector evidence and the missing E2E grid assertion into the existing finding. Active count is 106 through AUD-110 (AUD-068 and AUD-109 withdrawn).

- Added AUD-110: CI and production-smoke workflows omit explicit least-privilege GITHUB_TOKEN permissions. Phase 1 defines the least-privilege policy; Phase 10 applies it to ci.yml and Phase 11 applies it to production-smoke.yml.

## 2026-12-30 — Consolidated product/design planning (documentation candidate)

- Removed eight superseded historical Markdown snapshots from the active tree, preserving their original contents at the pinned Git commit in README.
- Kept 28 distinct-purpose maintained documents, with a single sequential roadmap, a scoped personal beta and a guided experiences contract.
- Expanded the existing design and UX specifications with component-level states, screen composition, typography, palette, motion, responsive and design acceptance criteria.
- No application, dependency, environment or deployment changes; exact-head CI and owner approval remain required.

## 2026-12-31 — V1 reliability

JSON backups now preserve timestamps and check document sizes before restore. Timetable switching uses a transaction. Dashboard reads use date windows and show a retry for failed subscriptions.

## V1 personal loop — December 31

- Task dates follow the configured day. Calendar finds records by due date in the displayed grid and shows their priority.
- Task, Habit, measurement and workout submissions reuse the same attempt ID after an uncertain save. Editable drafts remain available after errors.
- Focus countdowns use elapsed wall time and check duration bounds. Habit streaks continue beyond 520 completed periods.
- Measurements support decimal values, like-unit comparisons and saved history. Workout entries validate quantities and record new loads in kg.

### V1 mobile keyboard navigation

The closed mobile menu no longer receives keyboard focus. Escape closes the drawer, and the desktop sidebar retains its own width preference.

## V1 release safeguards

- Validate Vite production configuration and pin the Firebase Hosting target. Reject test hooks and emulator builds.
- Add Hosting security headers and check startup errors, failed requests and response headers. Align smoke with Node 24.
- Pin Firestore's Node gRPC dependency to 1.13.7 pending an upstream fix.
- Bind release builds to a clean Git commit and verify the served entry point and project during release smoke checks.

- Save daily habit check-ins transactionally and distinguish pending writes from confirmed history.

- Commit task status and recurrence together. Clamp monthly dates and retain successor identity after reopening.

## V1 legacy import integrity

- Preserve user edits and shared Page associations during concurrent legacy imports. Stop on destination conflicts.
- Avoid loading unrelated activity and full legacy collections to display counts.

## ClarityOS branding and Hosting target

- Rename the application to ClarityOS and target clarity-os.web.app within the existing focusos-7cd08 project. Preserve existing sign-in accounts, record paths, backup formats and repository identifiers.
- Verify the new title, sign-in heading and release site in smoke tests. The Hosting preflight rejects the previous default site.
