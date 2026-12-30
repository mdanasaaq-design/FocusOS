# FocusOS — Canonical Site Map and User-Flow Inventory

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


**Status:** Phase 2 UX and information architecture baseline  
**Authority:** This document is the canonical route, product-surface and user-flow inventory. `design.md` defines detailed interaction contracts; `prd.md` defines product requirements; `architecture.md` defines data and technical contracts.  
**Last reconciled:** 2026-12-26 against the accepted Phase 2 UX baseline and current main source observations. This describes intended routes, not implementation acceptance. Phases 0–3 and Phase 5 are accepted; Phase 4 remains parked by owner direction; Phase 6 is next. Remaining deferred shell/navigation/preference presentation work is assigned to Phase 10.

## 1. Purpose and maintenance

This document describes the intended user-facing FocusOS structure, not every implementation detail and not proof that a workflow is implemented.

For each product surface it records:
- purpose and owner;
- entry route and navigation access;
- main user actions and destinations;
- data/record expectations;
- empty, loading, validation, failure and recovery states;
- responsive and accessibility expectations;
- implementation owner where current behavior differs from the target.

A route existing in source does not make it a primary product surface. A route missing from navigation does not authorise deleting its data. Mark implementation gaps explicitly and use `CURRENT_VERIFICATION.md` for observed test evidence.

## 2. Product structure at a glance

```text
FocusOS
├── Dashboard                 fixed system area
├── Pages                     fixed system area / canonical Page Builder
│   ├── Page tree
│   ├── Page editor
│   │   ├── Identity
│   │   ├── Hierarchy
│   │   ├── Fields
│   │   ├── Tool Views
│   │   ├── Navigation visibility
│   │   └── Dashboard visibility
│   ├── Page runtime
│   │   ├── Page overview and fields
│   │   ├── Tool Views
│   │   ├── Child Pages
│   │   ├── Linked Nodes / records
│   │   └── Page history
│   └── Page lifecycle (archive / Trash / restore)
├── Calendar                   fixed system area
├── Settings                   fixed system area
│   ├── General / account
│   ├── Appearance
│   ├── Language and region
│   ├── Calendar and time
│   ├── Accessibility
│   ├── Dashboard configuration
│   ├── Tool defaults
│   └── Data and privacy
├── Tools                      separate launcher, not a fifth system area
│   ├── Tasks
│   ├── Focus Sessions
│   ├── Timer
│   ├── Habits
│   ├── Goals
│   ├── Workouts
│   ├── Measurements
│   └── Analytics
└── Compatibility surfaces     not primary navigation
    ├── Timetables
    ├── Study / Work legacy route
    ├── Pomodoro legacy route
    ├── Exercise legacy route
    └── Habits legacy route
```

Pages and Nodes each have their own recursive hierarchy. They are not nested into one shared tree. Tools use stable underlying records whether opened standalone or through a Page Tool View.

## 3. Route inventory

### 3.1 Canonical routes

| Route | Surface | Entry point | Purpose |
|---|---|---|---|
| `/` | Dashboard | Sidebar / mobile bottom navigation / logo | Read and use the configured overview |
| `/pages` | Pages Builder | Sidebar / mobile bottom navigation / New Page | Create, organise and configure Pages |
| `/page/:pageId` | Page runtime | Page navigation, Dashboard link, Pages Open Page | Use a configured Page |
| `/page/:pageId/:viewKey` | Page Tool View / history | Page runtime navigation | Use a specific configured view or Page history |
| `/pages/node/:nodeId` | Node detail | Page, Tool or Node link | Inspect and manage one Node |
| `/tools` | Tools launcher | Desktop sidebar / mobile drawer | Discover and open standalone Tools |
| `/tools/:toolKey` | Standalone Tool | Tools launcher or supported deep link | Use a Tool outside a Page |
| `/calendar` | Calendar | Sidebar / mobile bottom navigation | Browse dates, events and supported deadlines |
| `/settings` | Settings | Sidebar / mobile bottom navigation | Configure account-wide behavior and system preferences |

Settings subsections are conceptually grouped within Settings. Do not invent parallel top-level system areas for individual preferences.

### 3.2 Transitional and compatibility routes

| Route | Current/target disposition | Constraint |
|---|---|---|
| `/workspace` | Redirect to `/pages` | Workspace is not a product entity |
| `/workspace/node/:nodeId` | Redirect to `/pages/node/:nodeId` | Must preserve the actual Node ID; do not redirect to a literal placeholder |
| `/settings/configuration` | Transitional configuration route | Keep during Settings consolidation; it must not remain a competing Page Builder |
| `/settings/legacy` | Redirect to current Settings configuration | Preserve a safe route for existing links |
| `/habits` | Compatibility route | Retain until shared Habits Tool/View and legacy import are accepted |
| `/pomodoro` | Compatibility route | Retain until Focus Sessions replace the legacy timer and preserve history |
| `/exercise` | Compatibility route | Retain until Workouts/Measurements provide verified replacement workflows and preserve history |
| `/study` | Compatibility route | Retain until Study/Work over universal core Nodes and Phase 7 migration are accepted |
| `/timetables` | Non-primary compatibility route | Preserve route/data; no separate-product expansion or retirement without a distinct role and Calendar integration decision |
| Unknown route | Safe fallback to Dashboard | Do not discard user-entered data or imply a failed save |

D-018 governs legacy route retirement. No route retirement authorises deleting source collections or old records.

## 4. Global application entry

### 4.1 Sign-in

**Route:** unauthenticated application entry  
**Purpose:** authenticate the account owner.

Controls:
- Email.
- Password.
- Save login information.
- Sign in.
- Create account.

Expected flow:
1. User enters email and password.
2. User selects persistent or session-only sign-in behavior.
3. User submits.
4. FocusOS displays a clear loading state and prevents duplicate submission.
5. Success enters the protected application gate.
6. Failure displays an actionable, non-technical message and retains the email address.

States:
- Invalid email / credentials.
- Account already exists during account creation.
- Weak password.
- Network unavailable.
- Too many attempts / rate limiting.
- Disabled account.
- Loading and successful authentication.

**Password recovery:** required for first release under D-024. The current sign-in surface includes a reset path and generic non-enumerating confirmation; Phase 5 exact-head CI #51607950411 verified the behavior. Keep the generic response and error recovery contract.

### 4.2 Account creation and profile setup

**Entry:** successful new account creation with no completed profile.

Target flow:
1. Welcome / concise explanation of FocusOS.
2. Required display name.
3. Optional greeting preference.
4. Optional clock/time preference.
5. Optional date/calendar preference consistent with D-023.
6. Optional first Page name.
7. Finish setup.
8. Enter Dashboard.

Rules:
- First Page creation is optional.
- The optional field creates a Page, never a Node.
- No default Page, Node, capability, widget or sample record is created without user action.
- No student, work, health or other life category is required.
- Device timezone and locale may prefill defaults; preserve existing saved preferences.
- English is fully supported; other available languages are labelled Partial translation.
- Primary Calendar is Gregorian for the first release; secondary Hijri display may be selected.
- The setup completion state is published only after required profile/config writes succeed.
- A failure must preserve the entered draft and permit safe retry without duplicate Page creation.

Current main source observation (2026-12-26): Profile Setup still offers `Hijri` as a primary calendar choice, contrary to D-023's Gregorian-first decision. This reconfirms existing AUD-086 and is assigned to Phase 8 under D-023; do not infer that Phase 5 Auth acceptance covered this calendar behavior. AUD-111 was withdrawn as a duplicate. Onboarding persistence/retry and password recovery are accepted under Phase 5 evidence.

### 4.3 First Dashboard arrival

After onboarding:
- Open Dashboard.
- If the user has no configured widgets or Pages, show a useful empty state.
- Primary next action: **Create a Page**.
- Secondary relevant actions: **Explore Tools** and **Configure Dashboard**.
- Do not fabricate usage statistics, records or sample activity.
- Do not require the user to create a Page to use the rest of FocusOS.

## 5. Global shell and navigation

### 5.1 Desktop sidebar

Order and roles:
1. FocusOS logo → Dashboard.
2. New Page shortcut → Pages Builder.
3. Search Pages.
4. Dashboard.
5. Pages.
6. Tools launcher (separate utility destination).
7. Calendar.
8. Visible user Pages.
9. Settings in the lower persistent area.
10. Sign out in the lower persistent area.

The four system areas remain Dashboard, Pages, Calendar and Settings. Tools is a launcher entry, not a fifth system area.

The sidebar can collapse. Icon-only controls need tooltips or accessible names. Active state must identify the current destination and retain owning Page context for embedded Tool Views.

### 5.2 Mobile navigation

Bottom navigation:
- Dashboard.
- Pages.
- Calendar.
- Settings.

The mobile drawer provides:
- Full fixed navigation.
- Tools launcher.
- Visible user Page tree.
- Page search.
- Account actions.

Do not squeeze Tools or arbitrary user Pages into the fixed bottom bar. The drawer is the route to the complete navigation model.

### 5.3 Page tree visibility

- Active Pages appear as navigation links when explicit navigation visibility is enabled or a Dashboard pin has created a separately tracked automatic navigation promotion.
- A visible child under a hidden parent is promoted to the nearest visible navigation level, without changing its actual parent relationship (D-017).
- Hidden ancestors remain represented in Page Builder and breadcrumbs, not as forced navigation links.
- Nested visible Pages preserve their hierarchy where visible parents exist.
- Search returns matching visible Pages and the visible ancestor context needed to locate them.
- A hidden parent must not suppress an explicitly visible descendant.
- Archived and trashed Pages are excluded from active navigation.
- Expanding/collapsing the tree changes presentation only.

**Deferred presentation gap:** Current main still needs authenticated verification of hidden-ancestor Page visibility, matching-ancestor search expansion and embedded Tool View active-state behavior (AUD-032/AUD-048). These former Phase 4 items are assigned to Phase 10 while Phase 4 remains parked. PR #99 has candidate changes on an unmerged branch; branch CI is not mainline acceptance.

## 6. Pages Builder

**Route:** `/pages`  
**Owner:** Pages is the sole Page Builder.

### 6.1 Page list/tree

Purpose:
- Browse all active Pages, including Pages not shown in the sidebar.
- Search by Page name.
- Select a Page for editing.
- Expand/collapse child Pages.
- Understand selected Page and parent/child context.
- Access archived Pages and Trash lifecycle actions.

Empty state:
- Explain that no Pages exist.
- Offer **Create a Page**.
- Do not seed a template.

Loading state:
- Show loading feedback before the empty state.
- If loading fails, show the failure and a retry action.

### 6.2 Create root Page

Required:
- Page name.

Optional:
- Icon.
- Colour.
- Description.
- Collapsed-by-default navigation behavior where supported.
- Feature checklist.

The optional feature checklist:
- Is collapsed by default.
- Explains what each option enables.
- Can be skipped.
- Does not force a template or category.
- Selecting none creates a genuinely blank Page.
- Choices remain editable later.

New Pages do not automatically appear in the sidebar or Dashboard. Visibility is explicitly configured.

### 6.3 Create child Page

Entry: select a parent Page in Pages and choose Add child Page.

Behavior:
- Child Page receives the selected parent relationship.
- Child is a complete Page with its own identity, fields, Tool Views and history.
- Parent and child remain separate Page records.
- Creating a child does not create a Node.
- User can later move the Page to another valid parent in the Page Builder.
- Invalid self/descendant moves are rejected with clear feedback.

### 6.4 Edit Page

Sections:
- Identity: name, icon, colour, description.
- Hierarchy: parent and child Pages.
- Fields: user-defined Page fields.
- Functionality: capabilities and Tool Views without same-key duplication.
- Visibility: sidebar visibility and ordering.
- Dashboard: pin/visibility and ordering.
- Lifecycle: archive, Trash, restore and permanent deletion where permitted.

Draft behavior:
- Edits remain drafts until saved.
- Switching to another Page while dirty prompts before discarding.
- Validation errors identify the invalid field and preserve the draft.
- Save failure preserves the draft and provides retry.
- Success is displayed only after persistence confirms the save.

### 6.5 Page capability / Tool View selection

- A capability defines supported behavior.
- A Tool provides the reusable implementation.
- A Tool View is the configured Page presentation.
- For record-oriented Tools, the Tool View is the Page's user-facing presentation.
- Do not show the same key twice as a capability section and a Tool View.
- Do not allow duplicate same-key placements.
- Node capability references remain separate from Page Tool View presentation.
- Page-specific filters, layout, grouping and visible fields do not mutate global defaults or other Page views.

D-022 is accepted. The Page Builder must make this distinction understandable without exposing internal registry terminology.

### 6.6 Page lifecycle

Page lifecycle management (archive, Trash, restore and permanent deletion) belongs in Pages, alongside the Page hierarchy and editor. Settings must not provide a second Trash manager.

**Archive**
- Hides the Page from active use/navigation.
- Preserves its Page data and associated history.
- Offers Restore.

**Trash**
- Shows the affected Page and child subtree.
- Explains the retention period (30 days under the current Page lifecycle contract).
- Offers Restore.
- Does not silently delete underlying operational records.

**Restore**
- Explains which Pages are restored.
- Must preserve descendants that were independently in Trash before a parent operation.
- Failure remains visible and retryable.

**Permanent deletion**
- Requires an explicit, item-specific confirmation.
- Explains irreversibility.
- Underlying operational records/history are preserved and Page references detached where required by the architecture contract.
- Does not imply that associated Nodes or Tasks are deleted.
- Partial failure must not be reported as complete.

### 6.7 Page Builder / Settings boundary

Page creation, hierarchy, identity, fields, capability selection, Tool Views, navigation visibility and Page lifecycle are managed only in Pages.

Settings owns the account-wide user-created capability catalogue and its validated definitions. Pages selects which definitions a Page uses; Node detail manages Node attachment. This is not a second Page Builder.

Settings may link to Pages but must not expose a second Page editor. Current main retains overlapping Page creation/editing controls in the Settings configuration route (AUD-033/AUD-105). The single-owner target is accepted; deferred consolidation is assigned to Phase 10 while Phase 4 remains parked. Keep compatibility routes until replacement behavior is verified.

## 7. Page runtime

**Routes:** `/page/:pageId`, `/page/:pageId/:viewKey`

Purpose: use the Page as configured.

### 7.1 Overview

May display:
- Page identity and description.
- Configured Page fields and values.
- Configured Tool Views.
- Child Pages.
- Explicitly linked Nodes or records.
- Page history.

Only configured sections render. An empty Page is valid and should explain how to configure it in Pages.

### 7.2 Tool View route

- View belongs to a Page placement.
- Opening a view retains the owning Page as active sidebar context.
- Page breadcrumb/context remains available.
- View-specific filters and layout are independent.
- Records are the same underlying records as standalone Tool usage.
- Removing the placement does not delete records or history.

### 7.3 History

Page history is a durable record view:
- Search.
- Filter by capability/type where supported.
- Filter by status where supported.
- Open a linked source record where meaningful.
- Edit a title only where supported.
- Hide/restore a history record only where the underlying lifecycle contract supports it.

Empty state explains that no activity has been recorded. Hiding a history entry must not be presented as deleting the source Task, Habit, Goal or other operational record.

### 7.4 Page not found / load failure

- Missing Page: explain that it is unavailable and provide Back to Pages.
- Load failure: distinguish failure from a missing Page; show Retry and Back to Pages.
- Loading: show a loading state until the subscription resolves.
- A failed related-data subscription must not silently present a misleading empty Page.

## 8. Node detail

**Route:** `/pages/node/:nodeId`

Purpose: inspect and manage a general-purpose Node.

Sections:
- Identity and description.
- Parent and child Nodes.
- Custom fields and saved values.
- Supported capability references.
- Activity/history.
- Page association or backlinks when present.
- Archive/restore.

Rules:
- Node hierarchy is recursive and separate from Page hierarchy.
- A Node may be displayed in a Page without becoming owned by that Page.
- Moving a Page does not reparent a Node.
- First-release Node lifecycle is archive/restore only; no Node Trash or permanent delete (D-015).
- A missing Node and a failed Node load have different states.
- Saving field values or identity must retain the user's draft on failure.

## 9. Tools launcher

**Route:** `/tools`

Purpose: discover and launch reusable Tools independently of Pages. The launcher also owns global defaults for each Tool, keeping Tool-specific configuration next to the Tool it affects. The launcher also owns global defaults for each Tool, keeping Tool-specific configuration next to the Tool it affects.

Each Tool card/list item:
- Name.
- Short purpose statement.
- Clear Open tool action.
- Availability based on the registered Tool definition.
- No claim of support for unimplemented features.

Global Tool defaults:
- Show only registered settings supported by the selected Tool.
- Explain that these are global defaults, not Page-specific view settings.
- Show saving, success and failure states.
- Page-level overrides remain isolated from global defaults.

Global Tool defaults:
- Live in the Tools launcher beside the Tool they configure.
- Display only settings that the Tool actually supports.
- Explain that global values are defaults, not a Page-specific view configuration.
- Save state and errors are visible.
- Page-level overrides remain isolated from global defaults.
- The Tools launcher is the single editor for global Tool defaults; Settings must not duplicate them.

Current Tools catalog:
- Tasks.
- Focus Sessions.
- Timer.
- Habits.
- Goals.
- Workouts.
- Measurements.
- Analytics.

## 10. Standalone Tool

**Route:** `/tools/:toolKey`

Purpose: use a registered Tool without first creating or opening a Page.

Rules:
- Tool may operate on all records or an explicitly scoped subset according to its supported record scope.
- The user must understand the current scope.
- Opening standalone does not create a Page.
- A Tool View inside a Page uses the same underlying records.
- Global defaults and Page-specific overrides remain separate.
- Unsupported Tool keys produce a safe unavailable/not-found state and a link back to Tools.

### 10.1 Tasks

Purpose: capture and complete work.

Create/edit fields:
- Task title.
- Deadline (defaults to today under the current product direction).
- Priority.
- Optional Repeat rule.
- Optional preferred reminder time.
- Optional estimate in minutes.
- Optional Page/Node context where supported.

Actions:
- Create.
- Edit.
- Complete.
- Reopen where supported.
- Filter, sort, group and change list/compact presentation where configured.

Semantics:
- Use **Repeat** for recurrence.
- Preferred reminder time is metadata only; no notification is delivered (D-016).
- Calendar reads supported deadlines from Task records; it does not duplicate Task data.

### 10.2 Focus Sessions

Purpose: structured focus and rest cycles.

Configuration:
- Focus duration.
- Short-break duration.
- Long-break duration.
- Sessions until long break.
- Optional associated Task/context.
- Presets where supported.

Actions:
- Start.
- Pause/resume.
- Reset.
- Complete.
- Inspect saved completed-session history.

The active session is not a completed record. The long-break cycle must be explicit. Legacy Pomodoro remains compatible until replacement and history acceptance.

### 10.3 Timer

Purpose: elapsed-time measurement.

Actions:
- Start.
- Stop/save.
- Manual entry where supported.
- Inspect saved entries/history.

Timer is not a focus/break cycle and must not be described as Pomodoro.

### 10.4 Habits

Purpose: recurring behavior and check-in history.

Fields:
- Habit name.
- Repeat cadence (daily, weekly or monthly as supported).
- Optional preferred reminder time.

Actions:
- Create/edit.
- Check in.
- Inspect history and derived streak.
- Archive where supported.

Reminder time is metadata only; no delivery is promised (D-016).

### 10.5 Goals

Purpose: measurable outcomes.

Fields:
- Goal name.
- Target value.
- Unit.
- Period/date range.
- Optional Page/Node association.

Actions:
- Create/edit.
- Log dated progress.
- Change status.
- Archive.
- Inspect progress history.

Explain target and unit. Progress events remain inspectable when Goal configuration changes.

### 10.6 Workouts

Purpose: record exercise sessions.

Record:
- Date.
- Exercise.
- Sets.
- Repetitions.
- Load and unit.
- Duration where relevant.
- Optional association.

Actions:
- Log.
- Edit.
- Archive.
- Inspect session and volume history.

### 10.7 Measurements

Purpose: record dated values.

Record:
- Measurement name/type.
- Numeric value.
- Unit.
- Date.
- Optional association.

Actions:
- Log.
- Edit.
- Inspect history and change from previous measurement.

Measurements are distinct from workout records.

### 10.8 Analytics

Purpose: derive summaries from real source records.

Rules:
- No duplicate metric database solely for presentation.
- State the measurement, source, date range and relevant filters.
- Empty data produces an informative empty state.
- Visual charts include accessible text summaries.
- Analytics does not invent progress when source data is absent.

## 11. Calendar

**Route:** `/calendar`

Purpose: browse time and manage supported events/deadlines.

### 11.1 Main calendar

Controls:
- Previous month.
- Today.
- Next month.
- Month/year heading.
- Weekday headings in configured first-day-of-week order.
- Gregorian month grid.
- Optional secondary Hijri date display.
- Page filter where supported.
- Event creation action.

### 11.2 Day selection

Selecting a date:
- Updates the selected date.
- Shows events and supported deadlines for that date.
- Does not unexpectedly jump to another month.
- Allows the user to create an event for the selected date.

### 11.3 Event create/edit

Fields:
- Event name (required).
- Description (optional).
- Date.
- Time (optional where supported).
- Repeat rule (supported values only).
- Page association (optional).

Actions:
- Save event.
- Cancel.
- Delete (edit mode only, with confirmation).

Show validation and persistence errors. Preserve the form draft after failure.

### 11.4 Calendar semantics

- Gregorian is the primary first-release month grid.
- Secondary Hijri dates may be shown.
- Do not offer a primary Hijri grid until implemented and verified (D-023).
- Events and Task deadlines are different record types and are labelled distinctly.
- Preferred reminder-time metadata is not an event and does not mean a notification is scheduled.
- Recurrence uses **Repeat**.
- Timezone/date-only behavior follows Phase 1 contracts and later consumer integration owners.
- Do not silently shift date-only records when display timezone changes.

## 12. Dashboard

**Route:** `/`

Purpose: a user-configured overview of useful information.

### 12.1 Greeting and clock

- Greeting is optional and configurable.
- Greeting prefix and time-based greeting are separate concepts.
- Display name is optional in the greeting.
- Clock visibility, format and seconds are preference-driven.
- Greeting/clock placement is outside the widget grid where specified by Product Direction.

### 12.2 Widget grid

Potential widgets are available only when backed by a supported source and implementation:
- Date/time.
- Deadlines and tasks.
- Events/calendar.
- Habit/Goal progress.
- Page/Node summaries.
- Notes, counters, charts or other registered widget types.

Do not display unimplemented widgets as functioning. Do not create duplicate source records for widget display.

### 12.3 Configuration

Dashboard layout/widget configuration belongs in Settings or a clearly defined edit mode. The normal Dashboard is for reading and using information, not a competing editor.

Actions where supported:
- Add/remove.
- Enable/disable.
- Reorder/move.
- Resize.
- Configure.
- Collapse/hide/show.
- Switch saved layouts.

A widget's removal affects presentation only.

### 12.4 Empty and failure states

- No configured widgets: explain and link to Configure Dashboard.
- No Pages: offer Create a Page.
- No data for a widget: show a widget-specific empty state.
- Failed source read: show an error and retry; do not replace it with “no data”.
- Missing Page binding: explain that the Page is unavailable and provide a safe route back.

## 13. Settings

**Route:** `/settings`

Purpose: one home for global preferences and system-wide configuration.

Target groups:
1. General and account.
2. Appearance.
3. Language and region.
4. Calendar and time.
5. Accessibility.
6. Dashboard layouts and widgets.
7. Global user-created capability definitions.
8. Data and privacy, including supported compatibility imports.

Global Tool defaults remain in the Tools launcher. Page archive/Trash management remains in Pages.

### 13.1 General and account

- Display name.
- Account actions.
- Password recovery entry point (Phase 5 implementation).
- Sign out remains available in the global shell.

### 13.2 Appearance

- Theme and supported appearance preferences.
- UI scale and density where supported.
- Preview/feedback where practical.

### 13.3 Language and region

- Language.
- Regional locale.
- Date format.
- Honest partial-language disclosure.
- English is fully supported for the first release; Urdu, Hindi, Arabic, Telugu and Bengali remain partial (D-021).

### 13.4 Calendar and time

- Device timezone or explicit IANA timezone.
- Time format.
- First day of week.
- Gregorian primary Calendar.
- Optional secondary Hijri display.
- No false primary Hijri option before a verified grid exists (D-023).

### 13.5 Accessibility

- Text/UI scale.
- Density.
- High contrast.
- Reduced motion.
- Larger controls where supported.
- Keyboard and screen-reader behavior are baseline requirements, not optional settings.

### 13.6 Dashboard

- Dashboard layout selection.
- Widget configuration.
- Layout persistence.
- Do not expose Page schema or Page hierarchy editing here.

### 13.7 Global capability definitions

- Create and maintain account-wide user-created capability definitions and validated field schemas.
- Pages selects definitions for a Page; Node detail manages Node capability attachment.
- Do not create Page-specific fields or Tool View placements here.
- Do not present the global catalogue as a second Page Builder.

### 13.8 Data and privacy

- Export JSON backup.
- Select and inspect a backup before restore.
- Explain additive restore semantics: missing records are added; existing records are not overwritten/deleted.
- Show preview counts and warnings.
- Require confirmation before restore.
- Show restored/skipped/error outcomes.
- Preserve retry safety.

### 13.9 Settings consolidation

Current source has a Settings hub at `/settings` and an older configuration route at `/settings/configuration` containing overlapping Page editing and global preference controls. The target is one Settings surface with one authoritative editor per global preference, a global capability catalogue, and no Page Builder or Page Trash controls. Global Tool defaults remain in the Tools launcher. The deferred route/component consolidation is assigned to Phase 10 while Phase 4 remains parked. Keep compatibility routes until the replacement is verified.

## 14. Legacy and compatibility surface inventory

| Legacy surface | Current purpose | Target |
|---|---|---|
| Habits | Preserve existing access and data | Redirect only after shared Habits Tool/View and legacy import pass acceptance |
| Pomodoro | Preserve existing timer workflow/history | Redirect only after Focus Sessions replacement and history preservation pass acceptance |
| Exercise | Preserve existing workout/measurement access | Redirect only after verified Workouts/Measurements replacement |
| Study | Preserve existing Study/Work records | Redirect only after universal Node migration and replacement acceptance |
| Timetables | Preserve existing schedules and route | Non-primary compatibility; no expansion or retirement without Calendar role decision |

All legacy data remains within backup/export coverage. Do not run migration or delete legacy collections as part of Phase 2.

## 15. Cross-surface data and interaction rules

1. A record shown in multiple places remains the same record.
2. A Page Tool View is presentation configuration, not another data owner.
3. Global Tool defaults and Page-specific overrides are separate.
4. Page hierarchy and Node hierarchy are separate.
5. A Node displayed on a Page is not automatically owned by that Page.
6. Navigation visibility is not data lifecycle.
7. Archive is not delete.
8. Hiding/removing a widget or Tool View does not delete records.
9. Reminder-time metadata is not notification delivery.
10. Task deadlines and Calendar events remain distinct record types.
11. Date-only values use canonical date keys and configured timezone semantics.
12. A save error must not be presented as success.
13. Loading failure must not be presented as an empty state.
14. User drafts are retained after validation or persistence errors.
15. A retry must not create duplicate records.
16. Destructive actions state their scope and reversibility.

## 16. Global feedback-state inventory

Every data-backed surface must define applicable states.

| State | Required behavior |
|---|---|
| Initial loading | Show loading feedback; do not show an empty state prematurely |
| Successful load with data | Render current data and meaningful actions |
| Successful load with no data | Explain why the area is empty and offer a relevant next action |
| Read/subscription failure | Show error, distinguish from no data, offer retry |
| Invalid input | Identify the field and correction; preserve other draft values |
| Saving | Indicate progress and prevent accidental duplicate submissions |
| Save success | Confirm only after persistence succeeds |
| Save failure | Explain failure, retain draft and offer retry |
| Ambiguous network acknowledgement | Retry safely with stable identity/idempotency |
| Destructive confirmation | Identify target, scope, consequence and cancel option |
| Destructive success | State confirmed outcome and preserved/detached data accurately |
| Destructive partial failure | Report incomplete state; do not claim success |

## 17. Responsive and accessibility inventory

### Desktop
- Persistent sidebar.
- Page Builder tree/editor split where it improves work.
- Multi-column forms only when labels and fields remain clear.
- Main content remains readable at wide viewport sizes.

### Tablet
- Navigation and Page Builder adapt without horizontal overflow.
- Secondary panels may move below primary content.
- Controls remain touch-usable.

### Mobile
- Four-item bottom navigation: Dashboard, Pages, Calendar, Settings.
- Full menu/drawer includes Tools and visible user Pages.
- Page Builder uses a clear list-to-editor flow.
- Forms stack vertically.
- Dialogs remain within viewport.
- Calendar remains usable as a seven-column grid.
- No essential action is hover-only.

### Accessibility
- Semantic landmarks and heading hierarchy.
- Labels for all form controls.
- Accessible names for icon-only controls.
- Visible keyboard focus and logical tab order.
- Dialog/drawer focus management, Escape dismissal and focus restoration.
- Status/alert semantics for asynchronous feedback.
- Colour is not the only indicator.
- Reduced motion respected.
- Text alternatives for charts and visual metrics.
- WCAG 2.2 AA is the target; full conformance is not claimed by this specification.

## 18. Phase 2 reconciliation register

The following are source-observed gaps, not claims that Phase 2 implementation fixed them.

| Finding / contract | Source observation | Target behavior | Implementation owner |
|---|---|---|---|
| D-017 / AUD-032 | Sidebar tree/visibility behavior remains deferred on current main | Promote visible descendants to nearest visible navigation level without changing parentId; verify keyboard/mobile behavior | Phase 10 |
| AUD-048 | Embedded Tool View active state and search ancestor expansion remain deferred | Keep owning Page active and reveal visible matching ancestors | Phase 10 |
| AUD-020 | Historical onboarding terminology finding | Phase 5 onboarding acceptance is recorded in CURRENT_VERIFICATION.md; re-open only if a current user-visible mismatch is reproduced | Closed for Phase 5 scope |
| D-023 / AUD-086 | Profile Setup and SystemPreferences allow primary Hijri while Calendar renders Gregorian month boundaries | Restrict primary calendar to Gregorian; retain optional secondary Hijri only; preserve legacy saved preferences safely | Phase 8 |
| AUD-028 | Onboarding completion ordering/idempotency | Required writes, partial failure and retry were verified on Phase 5 exact head | Closed — Phase 5 |
| D-024 / AUD-040 | Password recovery required | Generic non-enumerating reset behavior verified on Phase 5 exact head | Closed — Phase 5 |
| AUD-033 / AUD-105 | Settings/Page Builder ownership consolidation remains deferred | Pages sole Page Builder; Settings global only; retain compatibility until verified | Phase 10 |
| D-022 | Page Builder has separate capability and Tool View controls | Prevent duplicate same-key Page surfaces | Phase 7 |
| PRD Page creation | Current simple create flow does not expose the full optional feature checklist | Collapsed optional checklist; blank Page when skipped | Phase 7 |
| D-018 | Legacy specialist routes remain active | Keep compatibility until replacement and migration acceptance | Phases 7–9 as allocated |
| D-019 | Study namespace remains legacy | Idempotent migration to universal core Nodes with identity/history preservation | Phase 7 |

Do not mark these items fixed until their owner phase implements and verifies them.

## 19. Phase 2 exit checklist

- [x] Four system areas and separate Tools launcher defined.
- [x] Desktop and mobile navigation model defined.
- [x] Page visibility and D-017 hidden-parent/visible-child semantics defined.
- [x] Canonical routes and compatibility routes reconciled with D-018.
- [x] Onboarding and first successful user journey defined.
- [x] Page creation, hierarchy, editing and runtime flows defined.
- [x] Page / Node / Capability / Tool / Tool View / Record terminology defined.
- [x] D-022 duplicate-surface behavior defined.
- [x] Tools and shared-record semantics defined.
- [x] Tasks, Focus Sessions, Timer, Habits, Goals, Workouts, Measurements and Analytics workflows defined.
- [x] Study/Work and Timetables compatibility boundaries defined.
- [x] Calendar and Dashboard responsibilities defined.
- [x] Settings ownership and consolidation target defined.
- [x] Loading, empty, validation, failure, retry and destructive-action journeys defined.
- [x] Responsive and accessibility requirements defined and assigned to implementation phases.
- [x] Source-observed gaps assigned to owner phases without claiming fixes.
- [x] Historical assumptions reconciled; this file now supersedes the previous pre-roadmap inventory.

Phase 2 acceptance was recorded in the project status and its exact-branch evidence. This checklist records specification coverage, not implementation or browser-test success. The 2026-12-26 pre-implementation reconciliation records remaining drift separately; do not reopen Phase 2 for unrelated downstream implementation.

## 20. Document authority

- `prd.md`: product requirements and acceptance criteria.
- `PRODUCT_DIRECTION.md`: concise product direction and feature workflow decisions.
- `architecture.md`: technical/data contracts and ownership invariants.
- `docs/DECISIONS.md`: durable decisions D-001 onward.
- `design.md`: detailed UX and interaction specification.
- This document: canonical route, surface and user-flow inventory.
- `docs/MASTER_DEVELOPMENT_ROADMAP.md`: phase order and exit gates.
- `docs/FILE_OWNERSHIP_MATRIX.md`: file ownership and freeze rules.
- `CURRENT_VERIFICATION.md`: observed verification evidence only.

## 21. Future route/surface extension inventory (not current routes)

Keep four fixed system surfaces and Tools launcher. Today is a view inside Dashboard, not a fifth primary system area or duplicate store. Optional guided content and editable template setup belong in Pages/Tools; fitness/yoga/care instruction opens in an activity/tool view with controls and accessible fallback. Future Awwab panel or assistant surface is opt-in; choose exact route/surface only in Phase 13; it previews typed actions and links back to canonical Pages/records. Settings holds global preferences, AI privacy/limits, reduced-motion/media controls and data ownership. PWA, offline and notifications support later only with device-tested explicit state; no unverified route is asserted existing. V1 uses the current supported route inventory and acceptance gate.
