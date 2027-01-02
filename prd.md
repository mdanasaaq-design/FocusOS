# ClarityOS — Product Requirements Document

## Expanded V1 planner

A person can describe tomorrow, choose three priorities, adjust the day with one hand and see progress across their life. The following outcomes define the expanded release. The December personal beta remains a historical subset.

| Reference and interaction | Acceptance scenario |
| --- | --- |
| Ten Things, 00:07–00:16 · Capture | Enter “Gym tomorrow at 7 am, study for two hours, call Ahmed at 4 pm”. Preview three editable entries with local dates. Ask about the missing study start. Cancel writes nothing. Confirm twice creates one set. Rank three tasks, complete one and retain the order on reload. |
| MOTIV, 00:00–00:20 · Plan | Switch day, week and month. Drag Gym into a gap or change its duration. Preview start, end and priority. A collision names the blocking event and prevents a silent overwrite. Show available minutes, offer an alternative, and support undo. Review unfinished items before carrying them forward. |
| Bhojon, 00:00–00:04 · Personalize | Add, hide, move and resize Today cards in edit mode. Other cards make room and snap into place. Cancel restores the prior arrangement. Save and reload phone and desktop layouts independently. |
| 2027 Planner, 00:03–00:29 · Act | Schedule a workout from a routine. Log sets, reps and weights. Show trained areas on front/back views with text equivalents. Review today, seven and thirty days. Completing a linked step once updates Today, weekly totals and the goal. Undo reverses that contribution. |
| Ten Things, 00:17–00:45 · Reflect | Check in on mood and energy, record gratitude, review habits and explain why a goal matters. Break yearly goals into monthly and weekly steps. Show completed versus total steps or measured progress. Reopen Today offline on an opted-in device and reconcile changes safely. |

Optional V1 modules include manual income, expenses and savings summaries, books, trips, meal plans, visual boards, sleep, hydration, nutrition and body measurements. Build on Pages and typed fields. Each module can be disabled without losing records. Test creation, editing, history, recovery and removal from Today independently. Instructional coaching and advanced integrations stay later.

Use original ClarityOS visuals. The references describe interaction quality. External AI, bank connections and paid services have no authorization here.

**Execution note:** Product requirements are defined here; implementation order and current phase status are governed by docs/MASTER_DEVELOPMENT_ROADMAP.md and PROJECT_STATUS.md. A requirement is not complete merely because a corresponding screen or code module exists.



## Current execution direction

Phases 0–3 and 5 remain accepted; Phase 4 remains parked (PRs #97/#99 are unmerged, not an active gate). Phase 6 is active. AUD-061 is resolved with best-effort export. Follow `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md`. The December 31 personal beta is a conditional, scoped milestone; it is not a waiver of phase, acceptance or production gates. The long-term product now includes optional guided life experiences (Phase 12) and ownership/mobility extensions (Phase 14). Do not implement dependent phases concurrently, rebuild existing systems, or deploy without approval.

## 1. Product Vision

ClarityOS is a configurable personal operating system. It provides the tools, while the user builds their own system according to their needs, structure, workflows, and preferences.

> ClarityOS provides the tools; the user builds their own ClarityOS.

ClarityOS is designed for a single owner initially. The approved long-term direction includes optional guided experiences with reviewed instructional content. Advanced guided modules are not required for the first personal beta.

## 2. Product Principles

- The user defines their own structure and workflows.
- ClarityOS must not assume a student identity, profession, or lifestyle.
- Users must not be forced into predefined life categories.
- User-created workspaces use the Page model; general-purpose organizational entities use the Node model. These concepts and hierarchies are distinct.
- Pages and Nodes support nested parent-child relationships within their own hierarchies.
- Tools provide reusable functionality. Nodes may support capabilities where useful, while Pages place configured views and specialist records retain domain-appropriate data models.
- Views present information; they do not define or duplicate the underlying domain records.
- Meaningful user data and history must persist reliably.
- Existing data must not be deleted or transformed destructively without explicit consent.
- Major behavior should be configurable where practical.
- Implementation status must be evidence-based; an intended requirement is not proof that the feature is complete.

### 2.1 First-release success measures

ClarityOS is initially a single-owner product and does not currently require product analytics or third-party behavioral tracking. Measure first-release success through automated acceptance evidence and moderated/manual workflow checks; do not add telemetry or collect behavioral data without an explicit privacy/product decision.

| Outcome | First-release success measure | Evidence |
|---|---|---|
| User-defined structure | A new user can create a genuinely blank Page, configure it later, nest Pages, and navigate without being forced into predefined life categories. | Authenticated browser acceptance for onboarding, Pages Builder and Page navigation. |
| Coherent shared workflows | A supported operational record retains one stable identity when presented in standalone and Page-embedded Tool surfaces; actions do not create accidental duplicates. | Shared-record emulator and authenticated browser regressions. |
| Reliable persistence | Every accepted create/edit/archive/restore action survives reload and account-session changes; failed writes are reported and can be retried without duplicate records or false success. | Repository/domain tests, emulator failure injection and authenticated E2E. |
| Private user data | Cross-owner and unauthenticated reads/writes are denied by Firestore rules. | Firestore emulator owner-isolation suite; target is zero unauthorized successes. |
| Recoverable user data | Export covers every manifest family and nested Node data; additive restore preserves existing records, round-trips supported data types and is safely retryable. | Backup/restore emulator suite and manifest/data-integrity assertions. |
| Usable core experience | In-scope primary journeys have no known P0/P1 defects; loading, empty, error, retry and destructive-action states are truthful and usable. | Issue/audit review plus authenticated browser and accessibility checks. |
| Accessible responsive interface | Shared controls and primary journeys meet the documented keyboard, focus, contrast, semantic and responsive acceptance requirements. | Automated accessibility checks where available plus manual desktop/mobile browser review. |

These are release acceptance measures, not claims of current completion. Baseline results and remaining gaps are recorded in `CURRENT_VERIFICATION.md`; do not report product success until the exact release candidate passes the applicable evidence.

## 3. Core Concepts

### 3.1 Page

A **Page** is a configurable workspace and user-facing application area. It is a distinct domain concept, not a Node renamed for display and not a different technical type for each workspace role.

A Page may have a parent Page, child Pages, identity, display configuration, navigation visibility, and placements for configured tool views. A Page may reference Nodes or records that it presents, but displaying a record does not automatically make the Page its owner.

Any Page may contain subpages. Nesting is recursive; a Page with children acts as a parent or “Master Page” because of its relationships, not because it is a separate entity type. A Page with no children is still complete.

A newly created Page should be able to start empty. It must not receive mandatory fields, capabilities, widgets, child content, or automatic sidebar visibility unless the user or an explicitly selected template configures them. The creation flow should offer an optional, progressively disclosed feature checklist so users can select the capabilities they want before saving; skipping the checklist must still create a genuinely blank Page. These choices remain editable after creation.

### 3.2 Node

A **Node** is a general-purpose user-owned organizational entity, such as a subject, project, goal, responsibility, or other user-defined concept. Nodes may have their own parent-child hierarchy, fields, supported capabilities, relationships, and history.

Nodes are not Pages. Node hierarchy does not define Page navigation, and a Node may be displayed by a Page or tool without being owned by that Page or automatically appearing in navigation.

### 3.3 Capability

A **Capability** describes behavior a tool or Node can support. Examples include task tracking, progress tracking, or notes. Capabilities, tool implementations, Page placements, Nodes, and specialist operational records are distinct concepts; configuration and data ownership must be explicit.

### 3.4 View

A **View** is a presentation of information, such as a list, table, calendar, timeline, chart, or card layout. Changing a view must not inadvertently redefine or destroy the underlying data.

### 3.5 System Module

A **System Module** is a fixed part of the ClarityOS environment that provides core navigation or infrastructure. Specialist features should generally be capabilities rather than permanent system modules.

## 4. Fixed System Areas

ClarityOS exposes four fixed system areas:

1. **Dashboard** — displays the user's configured overview.
2. **Pages** — creates, manages, and navigates user-configured Pages.
3. **Calendar** — provides calendar and scheduling functionality.
4. **Settings** — configures account-wide preferences, Dashboard layouts/widgets, data backup/restore, and system-wide behavior. Page creation, hierarchy, fields, capabilities, Tool Views, and Page navigation visibility are managed only in Pages.

The Pages management area is fixed; the individual Pages created by the user are not predefined system modules. The existence of a fixed Pages area must not force users into a predefined set of organizational categories.

## 5. Universal Node and Page Requirements

**Status: Partial / Unverified.** The domain model is documented, but the full authenticated lifecycle and persistence behavior still require end-to-end verification.

A Node may include:

- Identity: name, icon, color, and description.
- Status and retention behavior, including archive and deletion rules.
- Parent and child relationships.
- Sort and order information.
- Custom fields.
- Attached capabilities and their configuration.
- Node-specific configuration and presentation metadata where supported; Page layout, navigation visibility, and view placements belong to the Page model.
- Relationships to other Nodes.
- Activity and history records.
- Created and modified timestamps.

Requirements:

- Users can create, edit, organize, and configure Nodes.
- Nodes support nested parent-child relationships without a product-imposed shallow hierarchy limit.
- A Node's parent-child relationship defines organizational structure; it does not by itself require sidebar visibility.
- Users control which eligible Nodes/Pages appear in navigation and how they are ordered.
- A Page runtime renders only the features configured for that Page.
- Configuration and runtime presentation remain separate concerns.
- Refreshing or returning in a later authenticated session must not lose saved data.
- Archive, deletion, restoration, and retention behavior must be explicit and must not silently destroy meaningful history.
- Legacy Workspace navigation must be removed or redirected safely when it is no longer an intended product surface.

## 6. Capability Requirements

**Status: Partial / Planned by capability.** Existing specialist features are present in the project, but the unified Page-bound capability model and safe migration of legacy data require verification and further work.

Capabilities represent reusable behavior supported by tools or Nodes. Pages place configured tool views; they do not duplicate the underlying capability records. Built-in capabilities are registered through a controlled mechanism. User-created capabilities must use validated schemas rather than uncontrolled executable code; creation and Node attachment exist in the current implementation, while typed runtime behavior and Page record-management parity remain partial and require verification.

### 6.1 Capability families

- **Productivity:** Tasks, Checklists, Notes, Timer, Focus Sessions, Goals, and record-linked reminders where supported (not a standalone primary tool).
- **Planning:** Events, Scheduling, Recurring Schedules, and Timeline. Timetables remain subject to the explicit product/route decision in D-018.
- **Tracking primitives:** Checkbox, counts, duration, percentage and progress values used within a defined Tool or Node workflow. Do not expose a generic Tracking tool as a primary capability; Habits and Measurements remain distinct purpose-built tools.
- **Organization:** Tables, Lists, Tags, Categories, Files, Links.
- **Analytics and presentation:** Progress Indicators, Counters, Statistics, Charts, Calendar Views, Timeline Views, Cards.
- **Future capabilities:** Forms, Automations, Workflows, Dependencies, Calculations, Integrations, and a user-facing capability builder.

### 6.2 Composition requirements

Users should be able to combine capabilities to suit their needs. Examples include:

- A Fitness Page combining Workout Logs, Measurements, Goals, and Analytics.
- A Study Page combining Tasks, Focus Sessions, and Time Tracking.
- A Personal Page combining Habits, Notes, and Goals.

Specialist-app features should not become fixed top-level modules unless they provide essential system infrastructure. Existing standalone Pomodoro, Habits, Exercise, Tasks, Timetables and Study/Work surfaces are compatibility surfaces. Their final route disposition is governed by the Phase 2 UX decision and D-018 where applicable; migrate a surface toward Page-bound capabilities only after the replacement foundation is verified and the owner-approved scope is explicit.

### 6.3 Capability quality requirements

For applicable mature tracking capabilities:

- Associate records with a stable owner and relevant Node/Page.
- Support appropriate units, cadence, and configuration.
- Preserve meaningful event and history records instead of relying only on transient checkbox state.
- Support start/stop and/or manual entry for duration-based concepts.
- Derive summaries from source records where practical rather than maintaining inconsistent duplicate totals.
- Provide useful date-range filtering and history views.
- Support targets and progress where meaningful.
- Keep raw records inspectable or exportable before adding advanced analytics.
- Ensure missed days or incomplete periods do not erase prior history or permanently invalidate records.

ClarityOS should not copy gamification, blocking, social features, billing, or device-specific integrations unless they serve a clear personal operating-system need.

## 7. Dashboard Requirements

**Status: Partial / Unverified.** Dashboard UI contracts have been reviewed, but the complete customization and persistence workflow requires broader verification.

The Dashboard is a fixed system area whose content is user-configurable. Users should be able to:

- Add, remove, enable, disable, reorder, and configure widgets.
- Move and resize widgets where supported by the layout.
- Hide, show, collapse, and duplicate widgets where supported.
- Create and switch between multiple dashboard layouts.
- Display information from configured capabilities and Nodes.

Potential widget content includes greetings, time, dates, progress, deadlines, tasks, reminders, statistics, charts, timers, notes, counters, and calendars.

The rendered Dashboard and its configuration editor must remain separate: the Dashboard displays the saved configuration, while configuration and layout editing take place through the appropriate Settings surface. A greeting may be displayed above the widget grid and need not itself be represented as a grid widget.

## 8. Calendar and Scheduling Requirements

**Status: Unverified.** The required behavior is defined, but the current verification record does not establish full end-to-end coverage of calendar and scheduling workflows.

The Calendar must support:

- Standalone events and events associated with Nodes.
- Multiple calendar systems, including Gregorian and Hijri where supported.
- Configurable primary and secondary calendar systems.
- Language and regional preferences.
- Date and time formats.
- Time-zone selection.
- First day of week.
- Multiple calendar views.
- Configurable visibility of Node-linked events.
- Scheduling and recurring behavior where the corresponding capability supports it.

Calendar-linked records must persist and display consistently with the configured time zone and calendar preferences.

## 9. Identity, Onboarding, and Personalization

**Status: Partial / Unverified.** Some preference and greeting behavior has been reviewed and tested; the full onboarding and personalization journey requires further verification.

First-login onboarding should guide initial setup without assuming a fixed identity or workflow. Configurable options should include:

- Display name.
- Greeting prefix, such as Assalamualaikum, Namaste, or a custom greeting.
- Time-based greetings for morning, afternoon, evening, and night.
- Custom greeting mode.
- Clock visibility and format.
- Date visibility and calendar system.
- Time zone.
- Language and region.
- Guided setup for Nodes, capabilities, Dashboard, and Calendar.

The default greeting may combine a configured greeting prefix, a time-based greeting, and the user's display name. The complete greeting behavior must remain configurable.

## 10. Accessibility and Localization

**Status: Planned / Partial.** Requirements are defined; comprehensive accessibility and localization verification remains outstanding.

ClarityOS must not assume English, Gregorian dates, a specific region, or a single time format.

Settings should support, as implemented and expanded over time:

- Application language and regional formatting.
- Calendar systems, date format, time format, time zone, and first day of week.
- Font and interface scale.
- Contrast and theme.
- Interface density and reduced motion.
- Keyboard navigation and visible focus indicators.
- Adequate interaction targets.
- Screen-reader-friendly structure and labels.
- Notification and sound preferences.

Accessibility and localization must be considered in shared components and interaction patterns, not only in individual screens.

## 11. Data, Security, and Reliability

**Status: Partial / Unverified.** Core preference logic and the production build have passed local checks, but full authenticated workflow, persistence, and Firestore ownership/rules verification remain release gaps.

Requirements:

- Persist meaningful user actions in Firestore.
- Do not treat temporary UI state as durable history.
- Preserve meaningful user records and activity history.
- Enforce owner-only access to private user data.
- Validate data at domain and persistence boundaries.
- Use safe, documented, preferably additive migrations.
- Avoid destructive transformations without explicit consent and a recovery strategy.
- Keep pure business logic testable outside the UI.
- Ensure the UI communicates save failures rather than implying unsaved changes were persisted.
- Verify behavior across refreshes and new authenticated sessions.
- Avoid describing the product as production-ready based only on a successful build or homepage smoke test.

## 12. Implementation Status Summary

These labels summarize the current assessment of major capability groups. They are not substitutes for test evidence. Detailed check results, verification dates, and release risks belong in CURRENT_VERIFICATION.md.

| Capability group | Current assessment | Qualification |
|---|---|---|
| Product identity and architecture | Defined; documentation reconciliation in progress | Pages, Nodes, capabilities, Tools, Tool Views and records are distinct concepts. The product/architecture blueprint is being reconciled against accepted decisions. |
| Authentication and owner isolation | Auth/identity Phase 5 accepted; current main CI passes | Phase 5 exact-head CI #51607950411 verified UID switching, onboarding write ordering/retry and password recovery. A separate source inspection still finds the Profile Setup primary-calendar selector offers Hijri contrary to D-023; track as a focused presentation/contract defect, not as an Auth acceptance failure. |
| Pages, Nodes and Tool platform | Partial; verified slices exist | Hierarchy, lifecycle, shared-record and Tool-view tests exist; Page creation checklist acceptance, field-type consistency, draft preservation and complete custom-record workflows remain open (AUD-005/AUD-047/AUD-067/AUD-089/AUD-090/AUD-097) |
| Calendar and scheduling | Partial; verified slices exist | Event, recurrence and Timetable flows have browser/emulator coverage; timezone/date initialization, reminder semantics, broad reads and TimePicker normalization remain open (AUD-011/AUD-030/AUD-034/AUD-092/AUD-095) |
| Tasks, Focus, Habits, Goals and Fitness | Partial; mixed verification | Core workflows have E2E slices; Goals timezone failure, Habit/Goal create idempotency, streak horizon, Focus timer drift/recovery and custom duration validation remain open (AUD-011/AUD-039/AUD-046/AUD-062/AUD-096/AUD-099) |
| Dashboard and cross-feature integration | Partial / unverified | Configurable widgets and metric helpers exist; live Page/Node widget bindings, subscription error recovery, long-history bounds and query cost remain open (AUD-044/AUD-050/AUD-071/AUD-072) |
| Accessibility, responsiveness and localization | Partial | Some responsive, keyboard and regional preference checks exist; six-language support is currently partial and Phase 3 browser checks are not in the standard CI run |
| Production release | Not verified | A scheduled Cloud Smoke run passed on main, but deployed source SHA/rules provenance, project-pinned deployment, environment preflight and Hosting security headers remain open (AUD-057/AUD-060/AUD-079/AUD-103) |

Status definitions:

- **Implemented:** The stated capability is present and the required behavior has supporting verification evidence.
- **Partial:** Some behavior exists, but material requirements remain incomplete.
- **Planned:** The capability or requirement has not yet been implemented.
- **Unverified:** Implementation may exist, but current behavior has not been adequately confirmed.
- **Partial / Planned by capability:** Status varies among capabilities within the group; individual capabilities must not inherit a stronger status without evidence.

A basic implementation does not make every advanced requirement in its group implemented. Where evidence is incomplete, use Unverified rather than assuming success.

## 13. Scope Boundaries

### Current foundation scope

The current foundation focuses on:

- Secure single-owner use.
- Configurable user preferences.
- A consistent Node/Page model.
- Reusable capabilities attached to Nodes.
- Dashboard customization.
- Calendar and scheduling foundations.
- Reliable persistence and safe handling of existing data.

### Out of scope for the current foundation

- AI chat and autonomous planning.
- Voice assistant behavior.
- A complex automation engine.
- Multi-user collaboration.
- Uncontrolled runtime plugin execution.

These may be considered after the ClarityOS foundation is stable and its domain interfaces, permissions, and data contracts are reliable.

## 14. Acceptance Criteria

The foundation is not considered complete until the applicable criteria below are demonstrated in the running application and verified with suitable tests.

1. A user can sign in, sign out, and access protected areas only while authorized.
2. A user can configure their identity and preferences, and those preferences persist.
3. A user can create, edit, organize, and nest Nodes without being forced into predefined life categories.
4. A Page presents only the fields, tool views, and presentation features configured for it; displaying a Node or record does not implicitly make that data Page-owned.
5. A newly created Page can remain empty and does not automatically appear in navigation unless configured to do so.
6. A user can attach and configure supported capabilities on relevant Nodes.
7. A user can configure the Dashboard through its designated configuration surface without turning the Dashboard homepage into an editor.
8. Dashboard layout and widget settings persist across refreshes and later authenticated sessions.
9. Calendar preferences and supported standalone or Node-linked events behave consistently with the configured date, time, calendar, and time-zone settings.
10. Meaningful records and history remain available after refresh and a new authenticated session.
11. Access controls prevent one user from reading or changing another user's private records.
12. Legacy data is preserved through any migration, and legacy functionality is not retired until its replacement has been verified.
13. Core workflows remain usable on mobile layouts and support appropriate keyboard navigation, visible focus, and accessible labels.
14. Automated tests, authenticated end-to-end checks, Firestore ownership/rules checks, and production smoke checks provide evidence before release sign-off.

Acceptance criteria that depend on capabilities not yet implemented remain requirements; they must not be treated as completed solely because they are documented here.


## 15. Approved first-release product decisions

The following decisions close the Phase 0 product-definition questions and govern subsequent implementation. Their technical implementation and verification belong to the phases assigned in the master roadmap.

1. **Node lifecycle (D-015):** archive/restore only. No Node Trash or permanent deletion in the first release.
2. **Task recurrence and reminders (D-016):** recurrence is labelled Repeat. Task/Habit reminder times are stored preferences only; no notification delivery is claimed until a real service is implemented and verified.
3. **Page navigation (D-017):** visible child Pages remain discoverable when ancestors are hidden, without changing their actual hierarchy.
4. **Legacy routes (D-018):** preserve compatibility routes and data until each replacement/migration is verified. Timetables remain non-primary and receive no separate-product expansion until UX defines their role.
5. **Timezone (D-020):** device-detected timezone for new accounts, Asia/Kolkata fallback only if detection is unavailable; existing saved settings are never overwritten automatically.
6. **Localization (D-021):** English is the only fully supported first-release language. Other selectable languages must be labelled partial, with clear fallback disclosure; RTL completion is not claimed until verified.
7. **Capability and Tool View duplication (D-022):** a Page cannot show duplicate same-key surfaces. A record-oriented Tool View is the configurable Page presentation; Node capability references remain distinct.
8. **Primary calendar (D-023):** Gregorian month grid for the first release, with optional secondary Hijri dates. Primary Hijri selection remains unavailable until a true Hijri grid passes its acceptance tests.
9. **Study/Work model (D-019):** Study/Work uses universal core Nodes; the legacy study namespace is migrated idempotently in Phase 7 while preserving IDs, hierarchy, values, activity and references.
10. **Account recovery (D-024):** password recovery is required for first release; email verification is not mandatory for the initial single-owner product.

D-019 is accepted: Study/Work converges on universal core Nodes, with migration owned by Phase 7 and all IDs/history/relationships preserved. D-024 makes password recovery mandatory and email verification optional for the first single-owner release. No decision authorizes destructive migration, legacy-data deletion, Firestore rules deployment or production deployment.

## 16. Multi-release north star and acceptance requirements — 2026-12-30

**Goals:** make daily use genuinely simple while honoring user-defined organization and strong data ownership. The existing product and architecture remain the baseline; the master roadmap controls implementation sequence.

### Everyday experience
A first-run user may start blank or choose an editable opt-in template after the template feature is accepted. On the Dashboard they see today's schedule, priorities, relevant habit/focus/goal progress and next actions derived from actual canonical records. Quick capture and routine check-ins reduce manual entry. Pages can cover career, learning/student life, timetable and time management, exercise/yoga/fitness, sleep and personal care/skincare, personal goals or any chosen area. Do not make these categories mandatory or implement them as duplicate specialist databases.

### Guided experience requirements
Use reusable Tools and optional template definitions. Instructional exercise/yoga animations must illustrate actual technique, sourced and reviewed with rights to use; provide text/static mode, playback controls, accessibility and safe content boundaries. Routine guidance remains optional, configurable and non-diagnostic. Positive feedback uses meaningful progress and recovery rather than guilt or engagement traps. See `docs/GUIDED_EXPERIENCES_SPEC.md`.

### Measurable acceptance
The December 31 V1 beta focuses on verified authentication, Pages, tasks/calendar, habits, focus and fitness persistence, mobile/desktop usability and documented recovery limits. V1 criteria are defined in `docs/RELEASE_V1_2026-12-31.md`. Full V1 includes trusted-device offline recovery. Guided instruction and installability follow later. Progress claims require exact tests and actual user-visible outcomes; no feature or deployment is complete merely because it appears in requirements.

## Professional design requirement and ownership

The final ClarityOS product uses the detailed `docs/UI_DESIGN_SYSTEM.md` and screen composition in `design.md`: exact semantic palette, type hierarchy, shared buttons and components, complete states, human-designed information hierarchy and purposeful motion. `docs/GUIDED_EXPERIENCES_SPEC.md` covers teaching animations and content review. Keep the existing visual identity and reusable implementation rather than replace the stack or add a generic AI-style dashboard. Implement only in the phase owning each surface; Phase 10 reviews cross-surface adoption. The New Year personal beta remains deliberately scoped to verified core workflows with critical usability fixes; the full design target does not expand its release gate.

## V1 backup acceptance

Describe JSON export as best effort. Warn the owner before download, retain old backup compatibility, and reject oversized records before restoring any part of the file. Preserve timestamp type in new backups.

The personal preview checks both measurements and workouts. New workout loads use kg. Compare measurements only with earlier records of the same name and unit. Retries of an unchanged form must preserve the draft until confirmed. Timer acceptance covers start, pause, resume, completion and saved history in an open browser.
