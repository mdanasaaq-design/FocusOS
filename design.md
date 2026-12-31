# FocusOS — UX and Interaction Specification

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


**Status:** Phase 2 specification — authoritative target UX for implementation phases  
**Phase owner:** Phase 2 — UX and information architecture  
**Scope:** Information architecture, navigation, terminology, user journeys, interaction contracts and responsive behavior. Visual tokens and shared component implementation belong to Phase 3; application-shell and feature implementation belong to their matrix owner phases.

## 1. Product experience principles

FocusOS is a configurable Personal Operating System. It must help a person organise their own life and work without assuming a student, profession, household structure, productivity method or predefined category.

The experience must be:

- **Understandable:** users can tell where they are, what an item represents and what an action will do.
- **Progressive:** common actions are simple; advanced configuration appears when relevant.
- **Composable:** users build Pages and choose functionality rather than being forced into fixed specialist applications.
- **Consistent:** the same record, terminology, action and feedback mean the same thing in every context.
- **Recoverable:** drafts survive validation and save failures; destructive actions explain consequences and offer recovery where supported.
- **Honest:** unavailable, partial, legacy and unverified functionality is not presented as complete.
- **Accessible and responsive:** navigation and workflows work with keyboard, assistive technology, touch and narrow viewports.
- **Data-respectful:** a presentation or navigation change never silently changes record ownership or deletes underlying data.

The product should feel like one coherent operating environment, not a collection of unrelated dashboards or a generic productivity template.

## 2. Information architecture

### 2.1 Primary system areas

FocusOS has four fixed system areas:

1. **Dashboard** — a personalised overview of information the user chooses to see.
2. **Pages** — the canonical place to create, organise, configure and manage user Pages.
3. **Calendar** — a time-oriented view of events and supported deadlines.
4. **Settings** — account-wide preferences, Dashboard configuration, tool defaults, data and system configuration.

**Tools** are a separate discovery and launch surface, not a fifth system area. They are accessible from the desktop sidebar and the mobile navigation drawer. They may open independently or be placed as configured views inside Pages.

User-created Pages are first-class navigation destinations when the user enables their visibility. They are not fixed system modules.

### 2.2 Surface ownership

| Surface | Owns | Must not own |
|---|---|---|
| Dashboard | Read/use the configured overview; open linked content | Page editing, global preferences or a second configuration model |
| Pages | Page creation, identity, hierarchy, fields, capability selection, Tool Views, visibility and Page lifecycle | Global preferences or a duplicate Settings editor |
| Page runtime | Use configured Page content, Tool Views, child Pages, linked Nodes and Page history | Global tool defaults or Page schema editing |
| Node detail | Node identity, Node hierarchy, fields, supported capability references, values, activity and archive/restore | Page hierarchy or Page navigation ownership |
| Tools launcher | Discover/open standalone Tools; manage global Tool defaults in the context of each Tool | Page creation or a separate copy of records |
| Standalone Tool | Use the Tool and its shared records outside a Page | A separate data store from Page Tool Views |
| Calendar | Browse dates, events, supported deadlines and selected-day details | A separate task or reminder database |
| Settings | Global preferences, Dashboard layouts/widgets, accessibility, language/region, global capability definitions, data/backup, account and system configuration | Page Builder controls or Page lifecycle management |

A surface may link to another surface, but must not create a competing editor for the same entity or preference.

### 2.3 Core concepts and visible language

- **Page:** a user-defined workspace. A Page can contain child Pages, configured Tool Views, fields, Nodes or linked records. A parent Page is not a different entity type.
- **Node:** a general-purpose user-owned organisational entity. Node hierarchy is separate from Page hierarchy. A Node may represent anything the user chooses.
- **Capability:** a defined behavior supported by a Tool or Node. It is a product/domain concept, not automatically a separate screen.
- **Tool:** a reusable application that performs a defined job, such as Tasks or Focus Sessions.
- **Tool View:** a configured presentation of a Tool's records in a Page. It is not a new copy of the Tool or its records.
- **Record:** the persisted item managed by a Tool or domain workflow.
- **Activity/history:** durable events and records that explain what happened. Disabling a view must not silently erase history.
- **Dashboard widget:** a presentation of existing information; it is not the source of that information.

Do not use “Workspace” as a user-facing product concept. Use “Page” consistently. Do not label a Page creation action as Node creation.

## 3. Navigation model

### 3.1 Desktop

The desktop sidebar presents:

- Dashboard
- Pages
- Tools (separate launcher entry)
- Calendar
- User Pages whose navigation visibility is enabled
- Settings in the persistent lower section
- Sign out in the persistent lower section

The four system areas remain Dashboard, Pages, Calendar and Settings. The Tools link is visually and semantically a launcher entry, not a fifth fixed system area.

The active destination must be clear. When a Page Tool View is open, the owning Page remains the active Page context. When a nested Page is open, the current Page and its parent context remain understandable.

### 3.2 Mobile

The mobile bottom navigation contains the four fixed system areas: Dashboard, Pages, Calendar and Settings.

The mobile menu/drawer contains the full navigation tree, Tools launcher, user Pages, account actions and any navigation controls not suitable for the bottom bar. Tools must remain discoverable without relying on a desktop-only affordance.

The drawer must have a clear open/close action and a predictable focus and dismissal model. Exact animation, breakpoints and component implementation belong to Phase 3/4.

### 3.3 Page navigation visibility

Page hierarchy and navigation visibility are independent.

- A Page appears in navigation when the user explicitly enables navigation visibility or when a Dashboard pin creates a separately tracked automatic navigation promotion.
- A visible child of a hidden parent remains discoverable at the nearest visible navigation level (D-017).
- Promoting a visible child in the navigation tree must not change its stored `parentId`.
- Breadcrumbs, Page Builder hierarchy and parent/child relationships continue to show the real hierarchy.
- A hidden parent is not made visible solely because a descendant is visible.
- Search results include matching visible Pages and enough visible ancestors to preserve navigation context. Hidden ancestors do not become navigation links merely to satisfy search.
- Dashboard pinning promotes a Page to sidebar navigation through the defined automatic-promotion behavior. Track automatic promotion separately: unpinning removes only that automatic promotion and must not remove a separately enabled navigation setting.
- Archived and trashed Pages do not appear as active navigation destinations.

### 3.4 Navigation behavior

| User action | Expected result |
|---|---|
| Select Dashboard | Open the configured overview |
| Select Pages | Open the Page Builder |
| Select Tools | Open Tool discovery |
| Select Calendar | Open Calendar |
| Select Settings | Open Settings |
| Select a visible user Page | Open that Page |
| Select a Page Tool View | Open the view while retaining the owning Page as active context |
| Select a Node link | Open Node detail without changing Page hierarchy |
| Search Pages | Show matching visible Pages and relevant visible ancestors |
| Expand/collapse a Page | Change navigation presentation only |
| Hide a Page from navigation | Remove its navigation link without deleting or moving it |
| Pin a Page to Dashboard | Change Dashboard presentation; any navigation promotion follows the explicit saved rule |
| Open Tools on mobile | Use the mobile drawer, not an extra bottom-bar system slot |

### 3.5 Route and compatibility policy

Canonical destinations:

| Route | Product destination |
|---|---|
| `/` | Dashboard |
| `/pages` | Pages Builder |
| `/page/:pageId` | Page overview/runtime |
| `/page/:pageId/:viewKey` | A configured Page Tool View or Page history view |
| `/pages/node/:nodeId` | Node detail |
| `/tools` | Tool launcher |
| `/tools/:toolKey` | Standalone Tool |
| `/calendar` | Calendar |
| `/settings` | Settings hub |
| `/settings/...` | Settings sections |

Compatibility routes are not primary navigation:

- `/workspace` redirects to `/pages`.
- `/workspace/node/:nodeId` must resolve to the matching Node detail route while preserving the actual Node ID.
- `/habits`, `/pomodoro`, `/exercise` and `/study` remain available until the corresponding replacement and any required migration pass their acceptance gates. Only then may each route redirect to its canonical Tool/Page destination (D-018).
- `/timetables` remains a non-primary compatibility surface. Do not expand it as a separate product or remove/redirect it until a distinct role and Calendar integration are explicitly accepted (D-018).
- Legacy routes and collections must remain covered by backup/export and must not be deleted as a navigation cleanup shortcut.

A route being present in code does not make it a primary product surface. A route being absent from navigation does not authorise data deletion.

## 4. First-run and onboarding journey

### 4.1 Entry and completion

1. An unauthenticated user sees Sign in and Create account.
2. Successful account creation or sign-in enters the protected application gate.
3. A user without a completed profile enters Profile Setup.
4. Profile Setup collects the required display name and offers a small set of optional personalisation choices.
5. First-run preferences use device locale/timezone defaults where supported. New accounts use the device-detected IANA timezone, with Asia/Kolkata only as the fallback when detection is unavailable (D-020). Existing saved settings are not silently overwritten.
6. The user may optionally name a first Page. This is a Page, not a Node. Leaving it blank is valid and must not create a placeholder Page or Node.
7. Setup completes only after all required profile/configuration writes have succeeded. A partial failure must leave the user able to retry without creating duplicate Pages or falsely marking onboarding complete.
8. The user enters Dashboard.

### 4.2 Onboarding principles

- Do not ask the user to choose a profession, student status, life category or predefined productivity method.
- Do not require the user to create a Page, Node, Tool View, Dashboard widget or Calendar event to finish onboarding.
- Do not seed sample records or a default Page without explicit user action.
- Explain the four system areas and the separate Tools launcher briefly; avoid teaching the entire product before the user can enter it.
- Keep identity required only where needed for the account profile; other preferences remain editable later.
- Provide Back and clear progress for multi-step setup.
- Preserve entered values when validation or persistence fails.
- Do not offer a primary Hijri Calendar choice while the first-release primary grid is Gregorian (D-023). Secondary Hijri display may be configured.
- Show non-English languages as **Partial translation** with a clear explanation that untranslated feature copy falls back to English (D-021).
- Password recovery is a required first-release authentication workflow, owned by Phase 5 (D-024); do not imply it is already implemented in Phase 2.

### 4.3 First successful user journey

The target first-success journey is:

1. Sign in/create account.
2. Complete the short profile and optional personalisation setup.
3. Arrive at Dashboard with clear, non-blocking next actions.
4. Choose **Create a Page** (or enter Pages directly).
5. Give the Page a name; choose optional identity details.
6. Optionally expand the feature checklist and select the functionality needed. Selecting nothing creates a genuinely blank Page.
7. Save and open the Page.
8. Add/configure a Tool View or create a Node only when useful.
9. Create one real record or enter Page data.
10. See the saved result in the Page and, where applicable, in the same standalone Tool or Calendar/Dashboard view.
11. Refresh and confirm the record remains available.

The user can stop after onboarding and use Dashboard, Calendar, Tools or Settings without creating a Page. This is a valid empty starting state, not an onboarding failure.

### 4.4 Dashboard first-run state

When no Pages or Dashboard widgets are configured, show a calm explanation and useful actions such as **Create a Page**, **Explore Tools** and **Configure Dashboard**. Do not fabricate metrics, demo records or activity.

## 5. Pages Builder journey

### 5.1 Purpose and layout

Pages is the only Page Builder. Its job is to create and manage user workspaces and their configuration.

The primary Page Builder view should make these tasks easy to discover:

- Create a root Page.
- Create a child Page within a selected parent.
- Search and browse the recursive Page hierarchy.
- Select a Page and edit its configuration.
- Open the real Page runtime.
- Configure fields, capabilities and Tool Views.
- Set navigation and Dashboard visibility.
- Archive, restore, move to Trash, restore from Trash and permanently delete a Page according to the lifecycle contract.

A split tree/editor layout is acceptable on wide screens. On narrow screens, the tree and editor must become sequential views with an obvious way to return to the Page list. Do not force a wide desktop editor onto mobile.

### 5.2 Create Page

The basic creation flow is intentionally small:

- Required: non-empty Page name.
- Optional: icon, colour and description.
- Parent: root Page by default; child creation is initiated from the intended parent context.
- Optional feature checklist: collapsed by default and progressively disclosed.
- No mandatory template or category.
- No automatic sidebar or Dashboard visibility.
- No default Node or sample content.

Skipping the optional checklist must create a genuinely blank Page. The user can change all choices later in Pages.

### 5.3 Page configuration

The Page editor owns:

- Name, icon, colour and description.
- Parent Page and hierarchy.
- Custom data fields.
- Child-Page support and child Page management.
- Selection/attachment of supported capabilities and Tool View placements.
- Per-Page Tool View configuration.
- Sidebar visibility and ordering.
- Dashboard visibility and ordering.
- Collapsed-by-default navigation behavior where supported.

Global user-created capability definitions are managed in Settings; Pages selects which definitions a Page uses. Node capability attachment remains in Node detail. This separates the account-wide catalogue from Page-specific composition.

Changes are drafts until saved. Switching Pages or leaving the editor with unsaved changes must prompt the user before discarding. Validation and save failures retain the complete draft and identify the fields or action that need attention.

### 5.4 Capability and Tool View semantics

A capability describes behavior a Page or Node can support. A Tool is the reusable implementation of an activity. A Tool View is the configured interface for using that Tool's records inside a Page.

For record-oriented features that have a registered Tool, the Tool View is the Page's user-facing presentation. Do not render the same built-in feature twice through both a same-key capability section and a Tool View placement (D-022).

The Page Builder should use one understandable path to add a record-oriented feature. It must not require the user to understand internal registry relationships. Node capability references remain a separate Node-level concept.

Multiple views may present the same underlying records when their scopes allow it. View filters, layout, grouping and visible fields are independent presentation settings. They must not create duplicate records or overwrite another view's configuration.

### 5.5 Page hierarchy

- Any Page may contain child Pages recursively.
- A Page with children is a parent Page; “Master Page” is descriptive terminology, not a different entity type.
- A child Page is a complete Page with its own identity, fields, Tool Views and history.
- Page hierarchy and Node hierarchy are distinct.
- Moving a Page changes its Page parent relationship only; it does not silently reparent Nodes or rewrite record ownership.
- Hiding a Page from navigation does not delete, archive or move it.
- A visible child under a hidden parent remains discoverable according to D-017.

### 5.6 Page runtime

A Page runtime presents only configured content. It may contain:

- Page identity and description.
- Configured Page fields.
- Configured Tool Views.
- Child Pages.
- Linked Nodes or records where explicitly configured.
- Page activity/history.

A Page runtime is not the Page schema editor. A **Configure Page** action opens Pages with the relevant Page selected. Empty Pages explain how to configure them without implying that data is missing or broken.

### 5.7 Page lifecycle and destructive actions

- Archive hides a Page while preserving its data and history.
- Trash uses the accepted Page lifecycle and retention rules. The UI states what happens to child Pages and when permanent deletion occurs.
- Restore explains the scope of the restored subtree and must not silently restore descendants that were independently trashed before the parent operation.
- Permanent deletion requires an explicit confirmation that names the affected Page subtree and explains that Page references are detached while underlying operational records/history are preserved where the architecture contract requires it.
- Failure must be visible and retryable. Never claim deletion/restoration succeeded until persistence confirms it.
- Node lifecycle is separate: first-release Nodes support archive/restore only, not Node Trash or permanent deletion (D-015).

## 6. Node experience

Node detail is the place to inspect and edit one general-purpose organisational entity.

The user should be able to understand:

- Node name and description.
- Actual Node parent and child relationships.
- Custom fields and saved values.
- Attached supported capabilities.
- Activity/history and progress where applicable.
- Page association or links where present.
- Archive/restore state.

Do not imply that a Node belongs to a Page merely because a Page displays it. Do not change Node hierarchy when Page hierarchy changes.

Node creation and editing should be contextual and lightweight. Avoid forcing a fixed schema or fixed-depth hierarchy. Node names and structure are user-defined. A Node may be used for a project, responsibility, subject, goal or any other user concept.

First-release lifecycle: archive and restore only. Do not expose a Node Trash or permanent-delete action (D-015).

## 7. Tools and Tool Views

### 7.1 Tool launcher

The Tools launcher is the canonical place to discover available standalone Tools. Each entry should state:

- Tool name.
- Plain-language purpose.
- Whether standalone use is available.
- A clear **Open tool** action.
- Where useful, the option or guidance to add it to a Page.

Only registered, available Tools should be presented as launchable. Do not show unimplemented future capabilities as if they work.

Global Tool defaults belong in the Tools launcher alongside the Tool they configure. Page-specific view configuration belongs to the Page Builder and must override defaults without mutating other Page views. The launcher is the single editor for global Tool defaults; Settings must not duplicate them.

### 7.2 Standalone and embedded behavior

- Standalone Tool and Page Tool View use the same Tool contract and underlying records.
- Opening a Tool standalone does not create a Page.
- Adding a Tool View to a Page does not create a second copy of its records.
- Record scope and associations must be explained where a user can otherwise mistake “all records” for “records associated with this Page”.
- Removing a Tool View removes that presentation, not the underlying records or history.
- A Tool View has one stable placement identity and independent view configuration.
- Same-key duplicate surfaces and duplicate placements are prevented (D-022).

## 8. Feature workflow contracts

The following are target user-facing workflows. They define product behavior and terminology, not a claim that every workflow is currently implemented or verified.

### 8.1 Tasks

Purpose: capture and complete actionable work.

Create flow:
1. Enter a clear task name.
2. Set a deadline (defaults to today where the current product contract specifies).
3. Choose priority.
4. Optionally set a Repeat rule.
5. Optionally set a preferred reminder time.
6. Optionally set an estimate in minutes.
7. Save.

Use **Repeat** for recurrence. A reminder time is stored preference metadata only; do not imply a notification will be delivered until a delivery service is implemented and verified (D-016).

Task views should make open/completed state, due date and priority understandable. Completion, editing and reopening preserve the record's identity and history. Calendar displays supported task deadlines from the canonical Task records; it does not create duplicate deadline records.

### 8.2 Focus Sessions

Purpose: structured focus and rest cycles.

The workflow supports configurable focus duration, short break, long break and sessions-until-long-break; optional Task/Node/Page context; start, pause, resume, reset and completion; and saved completed-session history.

Long-break behavior must be explicit in settings and session feedback. A paused or active session must not be presented as completed. The legacy Pomodoro route remains a compatibility path until Focus Sessions replacement and history preservation pass acceptance (D-018).

### 8.3 Timer

Purpose: measure elapsed time for an activity and record it.

Timer is distinct from Focus Sessions: it measures duration and does not impose focus/break cycles. Users can start/stop and use supported manual entry. Saved entries appear in the relevant history. Do not label Timer as Pomodoro.

### 8.4 Habits

Purpose: track recurring behaviors.

A Habit has a name, repeat pattern (daily, weekly or monthly as supported), optional preferred reminder time, check-ins and history. Streaks are derived from the defined cadence and saved check-ins.

Reminder time is metadata only; no notification delivery is promised (D-016). Preserve history when a Habit is edited or archived.

### 8.5 Goals

Purpose: track a measurable outcome.

A Goal defines a name, target, unit, period/date range and progress entries. The interface explains the target as the destination and the unit as what is being measured. Progress history is inspectable. Editing, status changes and archive must not erase earlier progress.

### 8.6 Workouts

Purpose: record training sessions.

A workout may record exercises, sets, repetitions, load, duration and date. Units must be clear. Session and volume summaries derive from saved records rather than a disconnected duplicate total.

### 8.7 Measurements

Purpose: record dated values.

A measurement has a name, value, unit and date. The user can inspect history and compare with previous values. Measurement records are not the same as workout records.

### 8.8 Analytics

Purpose: summarise real source records.

Analytics is a derived presentation, not a separate duplicate data store. Every chart or metric must have an understandable label, period and source meaning. Empty states explain when there is insufficient source data. Charts need accessible text summaries.

### 8.9 Study and Work

Study/Work is a use case built over the universal core Node hierarchy and supported capabilities, not a separate fixed-depth schema or parallel permanent Node model (D-019).

The legacy `/study` route and legacy study namespace remain compatibility sources until Phase 7 migration and replacement acceptance preserve IDs, hierarchy, fields, values, activity and references.

### 8.10 Timetables

Timetables remain a non-primary compatibility surface. Phase 2 does not approve expansion into a separate standalone scheduling product. Existing route and records are preserved. Any future role must be defined around a clear Calendar integration and accepted before new product investment or route retirement (D-018).

## 9. Calendar experience

Calendar is the time-oriented system surface.

The first-release primary month grid is Gregorian. Secondary Hijri dates may be displayed. Do not offer a primary Hijri grid until a real Hijri grid has been implemented and verified (D-023).

Calendar should provide:

- Previous/next month and Today navigation.
- A clear selected date.
- Weekday headings ordered by the saved first-day-of-week preference.
- Events and supported open Task deadlines.
- A selected-day detail area with event/deadline context.
- Event create, edit and delete flows.
- Supported recurrence controls.
- Optional Page association for events.
- Configured locale, date/time format and timezone behavior.
- Clear empty states for days without scheduled items.

Calendar must distinguish an event from a Task deadline. A reminder-time metadata field is not a scheduled Calendar event and does not mean a notification will be sent. Recurrence uses the label **Repeat** where applicable.

## 10. Dashboard experience

Dashboard is a personalised overview, not a Page Builder or a settings editor.

- The optional greeting and live clock area sit outside the widget grid where configured.
- The grid displays saved widgets and their source data.
- Users configure widgets/layouts through Settings or an explicitly defined edit mode; the Dashboard itself prioritises reading and using information.
- A widget links to the underlying Page, Tool, Node or record when a meaningful destination exists.
- Removing or hiding a widget changes presentation only; it does not delete its source records.
- No fabricated metrics, demo activity or placeholder statistics.
- Empty state gives a clear route to Create a Page, Explore Tools or Configure Dashboard.
- Multiple Dashboard layouts are a configuration capability; switching layouts must not alter underlying records.

## 11. Settings experience

Settings is the home for account-wide preferences and system configuration. Tool-specific global defaults remain in the Tools launcher, and Page-specific configuration remains in Pages. Settings should be organised into clear sections and avoid duplicating Page management.

Target sections:

1. **General and account:** display name and account-related settings.
2. **Appearance:** theme and presentation preferences.
3. **Language and region:** language, locale and honest partial-translation labels.
4. **Calendar and time:** timezone, date/time format, first day of week, primary/secondary calendar behavior.
5. **Accessibility:** scale, density, contrast, reduced motion, keyboard and control-size preferences.
6. **Dashboard:** layouts and widget configuration.
7. **Capabilities:** account-wide user-created capability definitions and validated schemas. Pages selects definitions for Page use; Node detail manages Node attachment.
8. **Data and privacy:** export, backup preview, additive restore, and data-related controls.

Each persisted preference has one authoritative editor and one shared state contract. Do not create independent forms that write the same configuration fields.

Page identity, hierarchy, fields, capability selection, Tool Views, navigation visibility and Page archive/Trash lifecycle are not Settings responsibilities. They belong in Pages. Settings may manage the global capability catalogue, but must not edit a Page's composition or offer a second Page Builder. Global Tool defaults remain in the Tools launcher.

Existing route `/settings/configuration` is retained during transition until Phase 4 consolidates Settings. It must not remain a competing Page editor in the target UX. The exact redirect/alias behavior is implemented and verified by Phase 4.

## 12. System feedback and recovery journeys

### 12.1 Loading

- Show loading feedback when the requested data is genuinely unresolved.
- Keep the user's current context visible where practical.
- Avoid indefinite silent loading. A failed subscription/read transitions to an error state with a retry path.
- Do not show empty-state copy while data is still loading.

### 12.2 Empty states

An empty state explains:
1. What this area is for.
2. Why it is empty (when known).
3. One useful next action.
4. An optional secondary action only when it is relevant.

Examples:
- No Pages: **Create a Page to organise something your way.**
- Empty Page: **This Page is empty. Add a field or a Tool View when you are ready.**
- No Tool records: explain how to create the first record.
- Empty Calendar day: explain that no supported events or deadlines are scheduled for that date.
- Empty Dashboard: offer Create a Page, Explore Tools and Configure Dashboard.

Do not treat an intentionally blank Page as an error.

### 12.3 Validation

- Validate at the point of entry and again at the persistence/domain boundary.
- Associate errors with the relevant field where possible.
- Explain what is wrong and how to correct it.
- Preserve all valid user input when validation fails.
- Do not silently coerce or discard meaningful values.

### 12.4 Save and mutation feedback

- Disable duplicate submission while a mutation is in progress.
- Show an explicit saving state.
- Show success only after persistence confirms success.
- Show actionable failure feedback.
- Keep the user's draft after a failed save and allow retry.
- For ambiguous network acknowledgements, use stable identity/idempotent retry behavior rather than creating duplicates.

### 12.5 Destructive actions

Before archive, Trash, permanent deletion or destructive restore:
- Name the affected item.
- Explain the scope (including child Pages or linked records where relevant).
- Explain whether the action is reversible and the retention period where applicable.
- Use a clear cancel action.
- Do not use vague labels such as “Continue” for irreversible actions.
- Report the confirmed result and any partial failure accurately.

### 12.6 Network and subscription failures

- Distinguish no data from data that could not be loaded.
- Provide Retry without requiring a full browser reload when the owning feature supports it.
- Keep existing drafts visible.
- Do not silently replace a previous successful snapshot with an empty list on error.
- Show a non-blocking connectivity state only when it helps explain a failed action.

## 13. Responsive workflow requirements

### Wide desktop

- Persistent sidebar and main content region.
- Page Builder may use a tree/editor split.
- Dense tables and multi-column forms may be used where they remain readable.
- Main actions remain in predictable locations.

### Tablet

- Navigation and editor panes adapt without forcing horizontal scrolling.
- Secondary panels may move below primary content.
- Touch targets remain comfortable.

### Mobile

- Four-item fixed bottom navigation for Dashboard, Pages, Calendar and Settings.
- Full navigation and Tools remain available in the drawer.
- Page Builder becomes a list-to-editor flow or another clear single-column pattern.
- Forms stack vertically.
- Dialogs and menus fit within the viewport and remain scrollable.
- Calendar remains usable at seven columns without horizontal overflow.
- Tool Views retain their primary action and essential information.
- No essential function is hover-only.

Exact breakpoints, spacing tokens, typography scale and component dimensions are Phase 3 decisions. App shell, drawer implementation and responsive route behavior are Phase 4 implementation.

## 14. Accessibility and interaction requirements

- Use semantic landmarks and heading order.
- Every input has a programmatic label.
- Icon-only controls have an accessible name and a visible focus indicator.
- Keyboard users can reach every action in a logical order.
- Menus/dialogs manage focus, Escape dismissal and focus restoration.
- Status messages use appropriate live/status semantics; validation failures are associated with inputs.
- Colour is never the only carrier of state.
- Respect reduced-motion preferences.
- Maintain readable contrast and scalable text.
- Avoid hover-only information or actions.
- Charts and visual metrics have text alternatives.
- The visible wording explains consequential behavior in plain language.

WCAG 2.2 AA remains the accessibility target. Phase 3 defines and implements the shared visual/component baseline; Phase 4 and feature owners verify their workflows.

## 15. Product terminology and copy rules

Use these terms consistently:

| Use | Avoid |
|---|---|
| Page | Workspace (as a product entity) |
| Child Page | Folder (unless describing a folder-like relationship informally) |
| Node | Item when referring to the domain entity |
| Tool | App/module when referring to a reusable feature |
| Tool View | Duplicate capability screen |
| Repeat | Recurrence where shown to ordinary users |
| Preferred reminder time | Notification time when no delivery exists |
| Focus Sessions | Pomodoro as the primary product name |
| Timer | Pomodoro when describing elapsed-time measurement |
| Archive / Restore | Delete when the data remains |
| Trash / Permanently delete | Archive when describing Page lifecycle |

Do not expose internal collection names, registry keys, implementation terms or migration markers in ordinary UI copy.

## 16. Phase 2 acceptance criteria

Phase 2 is complete only when all criteria below are satisfied in the authoritative documents and reconciled site map:

1. Four system areas and the separate Tools launcher have unambiguous ownership and navigation.
2. Desktop and mobile navigation, Page visibility, hidden-parent/visible-child behavior and search semantics are specified.
3. Canonical routes and compatibility routes are mapped without authorising premature retirement or data deletion.
4. Onboarding and the first successful user journey are documented without forcing a Page/Node/category.
5. Page creation, editing, hierarchy, runtime, capability and Tool View semantics are clear and non-duplicative.
6. Node and Page hierarchies and lifecycles are distinct.
7. Tools launcher, standalone Tool and embedded Tool View behavior preserve shared record identity.
8. Tasks, Focus Sessions, Timer, Habits, Goals, Workouts, Measurements, Analytics, Study/Work and Timetables have a defined purpose and entry point.
9. Calendar and Dashboard responsibilities are clear and consistent with accepted decisions.
10. Settings has one global configuration responsibility and does not duplicate Page Builder behavior.
11. Loading, empty, validation, save, network, retry and destructive-action journeys are specified.
12. Responsive and accessibility requirements are explicit and assigned to their implementation phases.
13. The historical site map is reconciled: obsolete assumptions removed or explicitly retained as compatibility/historical notes; no contradiction with PRD, Product Direction or accepted decisions.
14. Every implementation gap found during UX reconciliation has a named owner phase and is not falsely marked fixed.
15. Cross-document terminology, internal links and route references are consistent.

## 17. Implementation boundary and known source observations

Phase 2 defines target behavior. It does not implement the following later-phase work:

- Phase 4: Sidebar navigation for visible children under hidden parents (D-017/AUD-032), active Page context for embedded Tool Views and search ancestor expansion (AUD-048), Settings route consolidation and mobile drawer behavior.
- Phase 5: onboarding write-order/retry safety (AUD-028), first-run copy/control corrections and password recovery (D-024).
- Phase 7: Page Builder duplicate same-key surface prevention (D-022), Page creation feature checklist and Page/Node platform behavior.
- Phase 8/9: Calendar, Dashboard and feature-consumer integration.
- Phase 10/11: broad accessibility, security, quality and release gates.

Source review against current main found UX-relevant gaps that must remain visible until their owning phases verify them:

- Profile Setup currently labels its optional first Page field as a “first node” in supporting copy/state naming and uses “Workspace” in a card; it creates a Page. The target copy and data concept are Page (AUD-020).
- Profile Setup currently exposes a primary Hijri choice even though D-023 requires a Gregorian primary grid until a real Hijri grid is verified.
- Sidebar currently filters navigation by visible parent relationships and does not implement D-017's visible-child promotion. It also needs embedded Tool View active-state and search-ancestor behavior (AUD-032/AUD-048).
- SettingsHub and the legacy configuration route expose Page configuration overlapping the canonical Pages Builder (AUD-033/AUD-105).
- Page Builder currently has separate capability and Tool View controls; D-022 requires preventing duplicate same-key Page surfaces.
- The legacy Node compatibility redirect must preserve the requested Node ID; the current route declaration requires implementation review before it is considered correct.

These are observations from source review, not Phase 2 fixes or verified browser failures. Their implementation remains with the owner phases above.

## 18. Document authority

- `prd.md` owns product requirements and acceptance criteria.
- `architecture.md` owns technical/data contracts.
- `PRODUCT_DIRECTION.md` owns concise product direction.
- `docs/DECISIONS.md` owns durable accepted decisions.
- This file owns UX and interaction contracts.
- `docs/FOCUSOS_SITE_MAP.md` owns the route/surface/flow inventory.
- `docs/MASTER_DEVELOPMENT_ROADMAP.md` owns phase order and exit gates.
- `docs/FILE_OWNERSHIP_MATRIX.md` owns primary file ownership and freeze policy.
- `CURRENT_VERIFICATION.md` owns observed verification evidence only.

Do not duplicate these documents' responsibilities. When a later phase implements a contract, update implementation status and verification evidence in its owner documents without silently rewriting the target UX.


## Current execution direction — 2026-12-30

Phases 0–3 and 5 remain accepted; Phase 4 remains parked (PRs #97/#99 are unmerged, not an active gate). Phase 6 database/backend is next, beginning with its source/caller/test preflight and owner decision AUD-061. Follow `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md`. The December 31 personal beta is a conditional, scoped milestone; it is not a waiver of phase, acceptance or production gates. The long-term product now includes optional guided life experiences (Phase 12), Awwab (Phase 13), and ownership/mobility extensions (Phase 14). Do not implement dependent phases concurrently, rebuild existing systems, or deploy without approval.

## 19. Everyday command center, guided content and purposeful motion

Within the fixed Dashboard, today's priorities, actual schedule, routines/habits, focus status and next action are quickly discoverable. Dashboard stays a viewer; Settings configures widgets; Pages remains sole Page Builder. Mobile prioritizes legibility, quick capture, one primary action per surface and a clear back/close path. Layer advanced configuration progressively, preserve blank Page, optional user-selected presets later, and present empty/error/retry separately. Calendar timeline and planned vs actual are future UX improvements within existing data contracts. Maintain shared typography, tokens, spacing, accessibility and responsive behavior.

Distinguish functional UI motion from instructional motion. Use small meaningful transitions and confirmation/progress feedback; respect user reduced-motion preferences and allow media play/pause/replay, text/static alternative, no autoplay sound and no required visual-only instruction. Exercise/yoga demonstrations require sourced/reviewed and original/licensed assets, not unreviewed generated advice. Use supportive feedback, not guilt/punishment for missed routines. Optional Awwab can provide read-only explanations, context/limitations, exact proposed actions with review, edit/reject/confirm and visible outcomes, plus accessible alternatives when offline or quota unavailable. No AI overlay obscures core actions. Future plans belong in Phase 12–14, not mandatory V1.

## Final visual composition and screen-by-screen target

Use the detailed tokens, primitive states, responsive grid and motion in `docs/UI_DESIGN_SYSTEM.md`. This is planned target UX, not proof of implementation. Keep existing route/navigation ownership.

| Surface | Desktop composition | Phone composition |
|---|---|---|
| Sign-in/onboarding | compact editorial title and focused form; optional introduction beside it | one column, visible fields, privacy/recovery links; optional template selection, blank start |
| Dashboard / Today | date + one next action; timeline and priorities lead, optional progress/habits beside; only configured widgets | greeting/date, next action, schedule, priorities, habits; user-configured order, short rows, no giant hero |
| Pages | navigation/tree and page title/summary, purposeful section and tool views, contextual create/edit | stack sections, compact page action bar, contextual editor with visible save/cancel |
| Calendar | date header + navigation, month/week/day as supported, selected-day detail | compact date navigation and chronological agenda; touch-friendly add, clear timezone |
| Tools | grouped real tool catalogue, favorites if supported, shared history | grouped list, search and concise names; no separate duplicate records |
| Settings | categorized list and form pane, account/privacy/data separate; clear save state | categorized lists, focused edit screen, confirmation only for consequential changes |
| Guided routines (future) | instruction panel, step/media and plan/history, optional details | step card with poster/play and rep/time cue, next/skip/pause, static alternative |
| Awwab (future) | contextual side panel or focused view with proposal/preview; no omnipresent modal | full-width focused conversation/preview, explicit personal-data scope and approve/cancel |

First-use and review flows: allow a blank personal system, offer optional career/student/timetable/fitness/skincare/communication templates without mandatory categories, explain one next action. Each template composes existing shared Planner, Task, Habit, Calendar, Focus and relevant tools rather than copying data. Each area supports plan → action → evidence → review; new areas follow same interaction language. Use progress based on real data, calm encouraging copy, no shaming missed days. Each view includes independently defined loading, empty, error, offline and successful states; primary action and useful information remain visible. No mock numbers or misleading completion. Surface changes are implemented only in their owning phase; tomorrow uses verified existing UI and targeted corrections.

### Personal beta forms

Measurement history shows the saved date, value and unit with like-unit change. The workout form names the load unit. Failed saves retain editable fields and show an inline alert. Calendar event editing uses a scrollable dialog on short screens.

### V1 mobile navigation correction

Below the desktop breakpoint, the closed navigation drawer must leave the tab order and accessibility tree. Opening the modal moves focus to Close menu. Escape, the close button and a backdrop click dismiss it. The browser returns focus to the trigger. Resizing to desktop dismisses the modal and restores the saved desktop width. The skip link remains available outside the drawer.
