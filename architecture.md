# ClarityOS — Architecture

**Phase 8 capture** — Parse local text into editable proposals in the configured time zone. Require missing starts, use an editable 30-minute initial duration and reject overlapping entries in one preview. Confirm at most 12 entries together. Keep ranked IDs separate from completion status. See docs/DATABASE_SCHEMA.md for the owner record contract.

**Phase 7 write contract** — Each mounted create form keeps an attempt ID across retries for identical input and owner. Confirmed success releases it. Creation checks the target document transactionally. Node creation and its history event share one transaction. Node edits and archive changes write history in the same batch. A move records history alongside the authoritative parent update, leaving subsequent path repair retryable.

**New-task draft storage** — Device recovery is off by default. With consent, store only unfinished new-task fields and an optional attempt ID, local date and time zone in browser local storage. Keys separate owner, Page and placement. A stale version blocks overwriting or deleting a newer saved draft. Explicit retry uses the original activity path. Page availability is checked before creation. Sign-out, account switch or revocation clears the previous owner’s drafts when storage is accessible. Drafts are plaintext on the device. Avoid shared browsers. No authenticated responses or credentials are cached here.

**[Expanded V1](prd.md#expanded-v1-planner)** — Capture produces editable proposals. Confirmation assigns stable IDs. Calendar, Today and goals project the same records. Keep placement preferences separate. Store pending offline changes per owner, compare revisions on reconnect and preserve conflicting drafts for review.

**Development sequencing:** docs/MASTER_DEVELOPMENT_ROADMAP.md defines the active sequential phases; docs/FILE_OWNERSHIP_MATRIX.md assigns one primary owner phase to every audited file. This document defines system contracts, not proof that each contract is fully implemented or verified.

## 1. Purpose and Status

This document defines the technical architecture ClarityOS is moving toward: the main concepts, their boundaries, their relationships, the responsibilities of each system layer, and the rules that protect data integrity.

It is an architectural target and implementation record, not a claim that every described capability is complete. The current application contains separate Page and Node data models, a central Tool Registry, a standalone launcher/runtime, Page-embedded tool views, and Firebase/Firestore persistence. Coverage varies by tool; remaining gaps are tracked in the phase plan and verification record.

Use these documents for their distinct purposes:

- `AGENTS.md` and `rules.md` — repository workflow and ClarityOS-specific rules.
- `prd.md` — product requirements and intended user experience.
- `architecture.md` — technical concepts, boundaries, contracts, and rules.
- `TECH_STACK.md` — approved runtime/dependency stack and operational constraints.
- `docs/DATABASE_SCHEMA.md` — concrete Firestore collection/document inventory, relationships, indexes and lifecycle.
- `DEPLOYMENT.md` — environment, release blockers, deployment and rollback boundaries.
- `design.md` — visual and interaction contracts.
- `docs/DECISIONS.md` — durable decisions and their rationale.
- `tasks.md` — work to do and its status.
- `PROJECT_STATUS.md` — current handoff state and next priorities.
- `CURRENT_VERIFICATION.md` — checks actually run and evidence currently available.
- `memory.md` and `CLAUDE.md` — concise project context and Claude-specific instructions; reconcile both with the current source-of-truth documents.

When implementation differs from the target, record the difference as implementation status or verification work; do not treat the target design as proof of completion.

## 2. Architectural Principles

1. **User-defined structure:** ClarityOS must not force users into predefined life categories or workflows.
2. **Distinct concepts:** Pages organize workspaces; Nodes represent general-purpose organizational entities; tools provide functionality; specialized records store operational data; views present data.
3. **One source of truth:** A record displayed in multiple places remains one record. A view or Page must not create an accidental duplicate.
4. **Separate hierarchies:** Page parent-child relationships and Node parent-child relationships serve different purposes and remain separate.
5. **Configurable composition:** A Page may combine information and multiple tool views. A tool may also run independently.
6. **Local presentation, shared data:** A view may have its own filters and layout without changing the underlying records or other views. Calendar Page and Node filters are independent constraints; combining or clearing them is presentation state only and never rewrites event/Task associations.
7. **Safe lifecycle operations:** Moving, hiding, archiving, or deleting a workspace must not silently reassign or destroy underlying records.
8. **Incremental evolution:** Preserve working features and user data. Introduce the target architecture in verifiable steps rather than rewriting the application solely for conceptual consistency.
9. **Explicit contracts:** Built-in and future tools must integrate through documented contracts, not arbitrary coupling to Page internals.
10. **Evidence-based status:** Design, implementation, and verification are separate states.

## 3. Core Domain Concepts

### 3.1 Page

A **Page** is a configurable workspace and user-facing application area. It is one Page concept, not separate technical entity types for Master Pages, subpages, and tool Pages.

A Page may have:
- A stable identity and owner.
- A name, description, icon, color, and ordering.
- An optional parent Page and zero or more child Pages.
- Navigation and presentation configuration.
- Zero or more tool-view placements.
- References to Nodes or records that it presents.
- Page-specific display configuration.

Any Page may contain subpages. Nesting is recursive and must not have a product-imposed shallow depth limit. A Page with children functions as a parent or “Master Page”; that is a role arising from its relationships, not a different entity type. A Page with no children is still a complete Page.

The fixed system areas Dashboard, Pages, Calendar, and Settings are system surfaces. User-created Pages can appear alongside them in navigation according to user configuration. The Pages system area manages Page hierarchy and workspace organization; tool discovery and launching are separate concerns.

A tool opened independently can be presented through a Page-like runtime without requiring a permanent user-created Page. If a user wants a persistent workspace for that tool, they can create or configure a Page for it.

### 3.2 Node

A **Node** is a general-purpose organizational entity, such as a subject, project, goal, area of responsibility, or other user-defined concept. Nodes can form their own hierarchy and can be linked to records and displayed by Pages or tools.

Nodes are not Pages, and Node hierarchy does not define Page navigation. A Node may be shown on a Page without being owned by that Page or automatically appearing in navigation.

A Node may contain identity, description, parent relationship, ordering, custom fields, tracking configuration, capability bindings/configuration, and presentation settings. It may also reference capabilities where useful, but it must not become a universal container for every operational record. Node navigation/Dashboard presentation is independent of Page navigation and placement.

### 3.3 Tool

A **Tool** is a reusable feature implementation that performs a kind of work, such as Tasks, Habits, Exercise, Focus Sessions, Notes, or Measurements. Timetables remains a non-primary compatibility route under accepted D-018; its long-term Calendar integration is deferred to the UX phase, so do not treat it as a settled Tool Registry capability.

Tools can:
- Launch independently through a tool-discovery/launcher interface.
- Render a view inside a Page.
- Render multiple configured views across Pages.
- Manage specialized records through their own domain/data contracts.

A tool is not itself a record and does not have to be a permanent system navigation module. Existing specialist routes are legacy application surfaces to be migrated only when the corresponding new experience is ready and verified.

### 3.4 Tool View / Placement

A **Tool View** is a configured presentation of a tool in a specific context. A placement identifies the tool and its view configuration; it does not contain a copy of the tool's underlying records.

Examples:
- Studies Page → Tasks view filtered to incomplete study tasks.
- Personal Life Page → Tasks view filtered to personal tasks.
- Standalone Tasks → broader view across the user's tasks.

Each view can configure filters, grouping, sorting, visible fields, and layout independently. Global tool settings provide defaults; per-view settings override those defaults. View configuration must not silently mutate record properties.

### 3.5 Specialized Record

A **Specialized Record** is operational data managed by a tool's domain model, such as a task, habit definition, habit log, focus session, calendar event, workout set, or measurement.

Not all specialized records should be forced into the Node schema. Tools may use data structures appropriate to their domain, with explicit validation and stable identifiers. Where a record represents an organizational concept, it may link to a Node; where it records an event or measurement, it can remain a specialized record.

### 3.6 Capability

A **Capability** is a defined behavior or operation a tool or Node can support. Capability concepts can describe reusable behavior, but they must not blur the distinction between a tool implementation, a record, a Page placement, and a Node.

The target architecture uses a controlled registry for built-in tools and capabilities. Future extensions must use validated schemas and defined interfaces rather than arbitrary executable code supplied as configuration. Persisted capability-key arrays are normalized to unique, trimmed, non-empty strings; malformed non-string values are ignored, while unknown string keys are preserved so newer or legacy capability identifiers are not silently erased by an older client.

### 3.7 Fixed System Areas

ClarityOS has four fixed system areas:
- **Dashboard** — renders the user's configured overview.
- **Pages** — creates, organizes, and navigates workspaces.
- **Calendar** — provides calendar and scheduling surfaces.
- **Settings** — configures application preferences and supported system behavior.

Tasks, Habits, Exercise, Timetable, and similar specialist features should not become additional permanent system areas merely because they have dedicated tool interfaces.

## 4. Relationships and Data Ownership

The architecture distinguishes four separate relationships:

1. **Page hierarchy:** which Page is the parent of another Page.
2. **Node hierarchy:** which Node is the parent of another Node.
3. **Record association:** which workspace or organizational context a record is associated with.
4. **View placement:** where and how a tool displays records.

These relationships must not be inferred from one another without an explicit product rule.

A task can, for example, be associated with Studies, linked to a Web Technologies Node, and shown in standalone Tasks plus one or more Page-specific Tasks views. It remains the same task record.

### 4.1 Record association defaults

When a user creates a record from within a Page, associate it with that Page by default when the record type supports Page association. Let the user choose to create a general record instead. The association is organizational metadata, not exclusive ownership by the Page.

A record may be associated with multiple workspaces where supported. A Page may also display a record without associating it with that Page. The UI must distinguish association from display/linking.

### 4.2 Shared data and local presentation

Changes to record properties—such as a task's title, due date, or completion status—apply to the single underlying record and are reflected in every view.

View-local properties—such as filters, grouping, sort order, visible fields, and layout—apply only to that view. Any Page-specific display treatment must be explicit and must not masquerade as a change to the record itself.

### 4.3 Moving Pages

Moving a Page changes its parent and navigation position. Its descendant Pages move with it. The move must not automatically reassign associated records or alter Node relationships. Any record reassignment is a separate, explicit operation.

### 4.4 Deleting Pages

Deleting a Page removes the workspace structure according to the supported deletion lifecycle; it must not implicitly delete the underlying tasks, habits, sessions, Nodes, or other records merely because they were displayed or associated there. Records that remain referenced elsewhere must remain accessible.

Page deletion behavior must be implemented consistently with the existing trash/archive/restore lifecycle and retention policy. Permanent deletion of Page metadata and deletion of underlying records are distinct operations. No destructive behavior should be introduced without explicit review and migration/testing.

Archiving a Page is a non-destructive subtree operation: the selected Page and every non-trashed descendant are marked `archived` together, while records and associations remain unchanged. The Archived Pages surface lists only the top-level archived roots; restoring a root restores its non-trashed subtree. Trash remains a separate lifecycle state using `trashedAt` and the 30-day retention policy. Archived and trashed descendants must not be accidentally untrashed by an archive restore.

Before permanently deleting a Page subtree, remove only the deleted Page IDs from supported association fields in every known owner-scoped record family: `nodes`, `activity`, `reminders`, `timetables`, `timetableCompletions`, `deadlines`, `habits`, `habitLogs`, `pomodoroSessions`, and `exerciseLogs`. The `tasks` collection is also checked defensively for forward-compatible/migrated records, but the current Tool Registry identifies Tasks as stored in generic `activity`; only then delete the Page documents. If a record is associated with multiple Pages, preserve its stable ID, content, completion state, history, and every association to a Page outside the deleted subtree. Do not delete a specialist record merely because its Page association is being removed. Any new collection that supports Page associations must be added to the lifecycle contract and its preservation tests. Multi-batch Page deletion must also be resumable after any committed chunk: never permanently delete the root while descendants remain, unless a durable deletion-operation marker preserves a supported recovery path. A later batch failure must not strand descendants behind a missing root; retry must complete the same operation without deleting unrelated Pages or operational records (AUD-104).

## 5. Tool Registry and Contracts

The current implementation uses a central **Tool Registry** (`src/tools/registry.js`) as the discoverable catalog of supported tools. The registry is a definition/catalog, not a single storage bucket for every tool's data. `src/pages/ToolLauncher.jsx` provides discovery, `src/pages/StandaloneTool.jsx` provides standalone launch, and `PageCapabilityRuntime` renders supported Page placements. Individual tool surfaces and configuration schemas are not yet at full parity.

A tool definition should specify, as applicable:

- Stable key and display metadata.
- Availability and compatibility information.
- Supported actions/capabilities.
- Specialized record types and data access contract.
- Supported standalone and Page-embedded views.
- Global configuration defaults and validation.
- Per-view configuration schema and validation.
- Navigation/launcher metadata.
- Versioning and migration requirements.

The runtime resolves a tool by its stable key and renders a supported view using its validated configuration. A Page stores a placement/reference and placement configuration, not executable code or duplicated records.

Tools may have different internal record models. Shared conventions should be introduced only where they provide a clear cross-tool benefit—for example owner scoping, stable IDs, timestamps, validation, activity history, and export/retention rules. Page-scoped Activity reads merge the direct `pageId` query with the `pageIds` association query; a complete result is emitted only after both listeners succeed. A failure in either query must not be hidden by a successful snapshot from the other query, and partial results must not be presented as complete.

The registry and shared runtime are implemented for the currently registered tool set, but not every legacy specialist route has been migrated and not every tool supports every view. Extend the registry incrementally, preserving stable record IDs and existing behavior.

## 6. System Layers

### 6.1 Presentation Layer

Responsible for:
- Routing and navigation.
- Page workspace rendering and recursive Page navigation.
- Standalone tool launcher and tool interfaces.
- Tool-view rendering and local presentation controls.
- Dashboard, Calendar, Settings, accessibility, and responsive behavior.

It must not duplicate domain rules or own persistence semantics.

### 6.2 Application Layer

Responsible for coordinating use cases:
- Creating, editing, moving, archiving, restoring, and deleting Pages.
- Creating and organizing Nodes.
- Launching tools and placing tool views in Pages.
- Creating and updating specialized records through tool contracts.
- Resolving associations and references.
- Managing global and per-view configuration.
- Coordinating preferences, Dashboard, Calendar, and onboarding.

### 6.3 Domain Layer

Responsible for pure, testable rules:
- Page hierarchy validation and cycle prevention.
- Node hierarchy validation and cycle prevention.
- Ordering and reparenting semantics.
- Record association and reference validation.
- Tool registry definition and configuration validation.
- Record-specific rules, recurrence, and progress calculations.
- Configuration normalization and safe defaults.
- Archive, trash, restore, and deletion invariants.

Page-tree operations and Node-tree operations must remain distinct domain contracts.

### 6.4 Data Layer

Responsible for:
- Firebase Authentication integration and owner scoping.
- Firestore reads, writes, subscriptions, and query helpers.
- Serialization, normalization, and persistence-boundary validation.
- Mapping existing storage structures to domain contracts.
- Additive migrations and compatibility handling.
- Safe batch operations and deletion/retention workflows.

### 6.5 Infrastructure Layer

Responsible for:
- Firebase configuration and hosting.
- Firestore security rules.
- Environment handling.
- Build, test, CI, and deployment configuration.
- Observability and error reporting where available.

## 7. Data Model and Persistence Boundaries

The current application uses separate Firestore-backed Page and Node collections under a user scope. Preserve that separation unless measured query patterns and an explicit migration plan justify a change.

Current known structures include:
- `users/{uid}/pages/{pageId}` for Pages and Page configuration.
- `users/{uid}/nodes/{nodeId}` for Nodes and Node-specific fields/configuration.
- Additional specialist-tool collections or records for their respective operational data.

This is a description of current storage boundaries, not a mandate that every future tool use one particular collection layout. The final storage model for tool definitions, placements, specialized records, events, and global/per-view configuration should be chosen according to access patterns, Firestore rules, transaction/batch limits, and migration safety.

### 7.1 Page contract

Conceptually, a Page includes:
- `id`, `ownerId`
- `parentId` (nullable)
- `name`, `description`, `icon`, `color`
- `order` or equivalent navigation ordering
- `navigationConfiguration`
- `viewPlacements` / Page configuration
- `createdAt`, `updatedAt`
- Explicit archive/trash/retention state where applicable

The current implementation uses a `config` object and fields including `parentId`, `archived`, `trashedAt`, timestamps, and navigation/presentation options. Do not rename or migrate fields merely to match this conceptual vocabulary; use adapters or a planned migration when necessary.

The current normalized Page `config` includes:
- `fields`, `capabilities`, `capabilityConfig`, and `toolViews` for Page-specific data and behavior.
- `showChildren` to enable child-content creation in the Page runtime.
- `showInNavigation` and `navigationOrder` for sidebar visibility and ordering.
- `showOnDashboard` and `dashboardOrder` for Dashboard pinning and independent ordering.
- `navigationPromotedByDashboard` to distinguish automatic sidebar promotion from an explicit navigation choice when a Page is pinned.
- `collapsedByDefault` to set the initial expansion state of a Page's sidebar branch; an explicit user expansion/collapse preference takes precedence.

Missing configuration keys are normalized to safe defaults (`false` for visibility/toggles and `0` for order values). These are additive Page configuration fields; existing Page documents require no destructive migration.

### 7.2 Node contract

Conceptually, a Node includes:
- `id`, `ownerId`, nullable `parentId`
- `name`, description and identity/presentation fields
- `order`
- `customFields` / domain fields
- Supported relationships and capability references
- `createdAt`, `updatedAt`
- Explicit archive/retention state where applicable

In the current implementation, Node documents include fields such as `moduleKey`, `pageId`, `parentId`, `path`, `tracking`, `capabilities`, `capabilityConfig`, `presentation`, and `fields`. Some legacy module namespaces remain readable. Treat these as current implementation details; do not assume every field belongs in the long-term universal contract.
 
Current Node workflow details:
- `fields` use stable IDs, unique names and supported types. Schema validation rejects malformed/duplicate definitions, unsupported types, invalid select options and the reserved `__progress` key. A required file field is rejected until file storage is supported.
- Required Node fields and required custom-capability fields are checked before values are saved. Numeric zero is valid; required checkboxes must be checked.
- `tracking` defines leaf progress behavior (for example count/target, duration, percentage or checkbox). The daily value is stored as `__progress` in the Node's dated values document. Derived Nodes aggregate the progress of active children.
- Node values are stored under `users/{uid}/nodes/{nodeId}/values/{dateKey}`; activity/history is stored under `users/{uid}/nodes/{nodeId}/activity/{activityId}`. Date keys use the configured application time zone.
- `capabilityConfig` is keyed by built-in capability key and stores the selected capability's validated defaults (for example a Tasks view).
- `presentation` stores Node navigation/Dashboard visibility, collapsed-by-default behavior and independent navigation/Dashboard ordering. These flags do not mutate Page presentation.
- Archiving a Study Node is non-destructive. The Study surface lists archived Nodes after reload and provides a restore action; values and activity remain attached to the same Node.
- Archiving a Node with active descendants is refused with an actionable error. Descendants must be archived or moved first, preventing active Nodes from becoming hidden beneath an archived ancestor. Descendants archived independently remain independently restorable; Node values and activity are never deleted.

### 7.3 Node path invariant

For the current Node tree, `parentId` is the source of truth. The `path` array is a derived materialized ancestor list used to support subtree operations. It contains ancestor IDs in root-to-parent order and excludes the Node's own ID. Root Nodes have an empty path.

Never change `path` independently of `parentId`. Node creation and reparenting must validate ownership, parent existence, namespace constraints where still applicable, and cycles, then update descendant paths consistently. Reparent operations must chunk writes below Firestore's 500-write batch limit. Because chunked writes are not atomic across the entire tree, `parentId` remains authoritative and `repairNodePaths(uid, moduleKey)` must be safe to rerun after a partial failure. Path repair recomputes from the parent graph, rejects missing parents/cycles before writing, and updates only stale cached paths.

Do not copy this Node path field into Page hierarchy by default. Page hierarchy has its own relationship contract and validation.

### 7.4 Timetable and completion contract

Current timetable records are stored under `users/{uid}/timetables/{timetableId}`. Each record contains a name, optional description, an `active` flag, and an entries array. Entry times use strict 24-hour `HH:MM` strings; each end must be after its start, and entries in one timetable must not overlap. Entry IDs must be unique. Missing or duplicate legacy IDs are represented by unique invalid repair placeholders and cannot receive completion check-ins. An owner may explicitly save an otherwise valid, non-overlapping timetable to assign fresh stable IDs; invalid time ranges, overlaps and malformed non-array collections remain blocked. Timetable creation allocates a document ID before writing and uses a create-if-missing transaction. The editor retains the same ID and normalized repair data across retries of an unchanged draft, so ambiguous responses cannot create duplicate timetables or regenerate entry IDs and orphan completion history.

At most one timetable should be active for a user. The current activation operation reads the owner-scoped timetable set and updates the active flag on every existing timetable in one atomic Firestore batch. Do not optimize this by updating only apparently changed documents: concurrent activations based on the same earlier snapshot could otherwise leave multiple active flags. The target timetable must exist before any write. This batch is subject to Firestore's 500-write limit; a future scaling change must preserve the single-active invariant rather than splitting the operation into independent chunks.

Daily completion history is stored separately under `users/{uid}/timetableCompletions/{YYYY-MM-DD}`, with boolean values keyed by `{timetableId}:{entryId}`. It is independent of the active timetable flag. Changes to active selection must not reset completion history; any future cleanup policy for deleted timetables must be explicit and must not silently discard historical completion records.

### 7.5 Backup and restore contract

The current JSON backup uses a versioned manifest for supported owner-scoped collections and fixed profile/config documents. Version 3 includes the full current and compatibility manifest. Legacy version 2 backups are also accepted with an explicit warning because they contain only the narrower collection set available at that time. Node documents include their nested values and activity subcollections. New persisted data families must be added to the manifest and its tests in the same change.

Restore is additive and idempotent: it may create missing documents under the currently authenticated user's users/{uid} tree, but it must never overwrite or delete an existing document. Existing IDs are skipped. The restore path validates the version, version-specific collection manifest, document IDs, and nested Node arrays before writing. A version 2 restore imports only the records present in that older backup and must not be described as a complete account recovery. It checks each target document inside a Firestore transaction and writes only when the document does not exist. Work is split into bounded transactions; if a later chunk fails, the same backup can be retried and already-restored IDs are skipped.

A successful export or an additive restore test is not, by itself, proof of account recoverability. Complete a safe-account export/restore rehearsal and verify representative Pages, Nodes, Node values/activity, configuration, specialist records, and associations before claiming recoverability or retiring legacy data.

### 7.6 Ownership and access

Persistent user data must be scoped to its owner. Domain validation and Firestore security rules must both enforce the intended access model; client-side checks alone are insufficient. Cross-record references must not permit a user to reference or mutate another user's private data.

### 7.7 Focus session completion and persistence

The current standalone Pomodoro surface stores completed sessions in `users/{uid}/pomodoroSessions/{sessionId}`. The Page/standalone registry-based Focus capability stores completed sessions as `focus_completed` records in the owner-scoped `activity` collection. These are existing compatibility surfaces; do not silently delete or rewrite legacy `pomodoroSessions` data when improving the Page-based runtime.

A timer tick may update countdown state, but persistence and other side effects must never run inside a React state updater. Completion is coordinated outside the updater and guarded so repeated updater execution or effect setup cannot initiate duplicate completion work.

A focus run receives a stable document ID before completion. The completion write uses that ID as the Firestore document key and an idempotent upsert; retrying an ambiguous network failure must converge on the same record rather than create a second session. Preserve the original `createdAt` timestamp on retries. Keep session history owner-scoped and retain Page/Node association metadata where the record type supports it.

Legacy records remain readable and exportable until an explicit, additive migration has been implemented, rehearsed with disposable accounts, and verified. Do not auto-migrate or retire the legacy collection during login/startup.

### 7.8 Habit definitions, check-ins and legacy migration

Habit definitions and check-ins use the owner-scoped `activity` collection: definitions use `capability: "habits"` and `type: "habit"`; check-ins use `type: "habit_checkin"` and reference the definition through `metadata.habitId`. Standalone and Page views must retain the same activity IDs. A Page view may include unassociated records through its explicit `recordScope: "all"` configuration.

Cadence periods are calendar-based: daily uses the configured local date key, weekly uses the user's saved `weekStartsOn` preference, and monthly uses the calendar month. Targets count distinct check-in dates within the period. Check-in document IDs are deterministic per habit and local date, so repeated clicks or multiple views converge on one daily record. Streaks count consecutive completed cadence periods and allow the current period to remain pending until it closes.

Reminder time is optional configuration stored on the habit definition. A saved time is not itself proof that a notification was delivered; reminder delivery remains integrated with the Reminders workflow.

Legacy `meta/habitList` and `habitLogs` are retained as source records. Import is explicit, additive and retry-safe. A migration marker is written only after the import completes. Re-importing the same source into another Page reuses the same activity IDs and adds the Page association rather than duplicating the habit or its check-ins. Never delete legacy definitions or logs as part of import.

### 7.9 Recurring Task occurrence idempotency

Recurring Task completion first marks the source Task completed and then creates its next scheduled occurrence. The next occurrence ID is deterministic from the source Task ID and computed next due date. Creation uses a Firestore transaction that writes only when that ID is absent. If the client receives an ambiguous network failure after the write commits, reopening/retrying the source Task converges on the same next occurrence. The retry must not overwrite an existing occurrence or edits made to it. If the next occurrence was not created, the completed source remains completed and the UI must report the partial outcome; it must not claim the full recurring workflow succeeded.

### 7.10 Goal progress attempt idempotency

Each user-initiated Goal progress log receives a unique attempt ID before its Firestore write. The UI retains that ID while the same value/unit submission is retried after an ambiguous failure. A transaction creates the Activity record only if the attempt ID is absent, so a retry cannot double-count progress or overwrite the first committed record. A new intentional log—even with the same value on the same date—receives a new attempt ID and remains a separate history entry. The attempt ID is scoped into the Goal progress document ID; records remain owner-scoped under `users/{uid}/activity`.

### 7.11 User-initiated Activity create attempts

For create operations that represent a distinct user action (for example a Task, Workout or Measurement log), allocate an attempt ID before writing and retain it while retrying the unchanged form submission. Use a Firestore transaction that creates the document only when absent. If the write committed but the client received an ambiguous failure, retry converges on the same Activity ID. Once the submission succeeds, clear the attempt token; a later intentional submission gets a fresh ID even if all values are identical. Editing an existing record continues to use its existing ID and update path.

### 7.12 Measurement history comparison

Measurement deltas are derived from the nearest strictly earlier record with the same measurement name and unit. Newer records must never be used as the baseline for older history rows, and values with different units must not be subtracted or combined. The source measurement records remain unchanged by history rendering.

### 7.13 Calendar reminder create attempts

Creating a Calendar event allocates a reminder document ID before the Firestore write and retains it for retries of the unchanged form. A Firestore transaction creates the reminder only when absent, so an ambiguous response cannot produce duplicate events. A new event form gets a new ID; editing and deleting continue to use the existing reminder ID. Reminders remain owner-scoped under `users/{uid}/reminders`.

### 7.14 Node creation attempt idempotency and Task status acknowledgements

The Study Node creation flow allocates a stable Node document ID before the write and retains it for retries of the unchanged form. When `addNode` receives this `nodeId`, it uses a Firestore transaction to create the Node and its deterministic `created` activity entry only when the Node is absent. If the write commits but the response is lost, retrying with the same ID returns the existing Node without overwriting it or creating a second Node/history entry. A new or changed submission receives a new ID. Existing callers that do not provide an attempt ID retain the legacy generated-ID write path.

Task completion, reopen, archive and restore mutations await the Firestore update before presenting their success status. These messages are acknowledgement feedback only; status filters and per-view presentation remain local view configuration and do not mutate record associations.

## 8. Configuration Architecture

Configuration has distinct scopes:

- **User/application preferences:** language, region, time zone, calendar behavior, accessibility, theme, and other account-wide settings.
- **Global tool configuration:** defaults for a tool across contexts.
- **Page configuration:** workspace identity, navigation, hierarchy presentation, and Page-level composition.
- **Per-view configuration:** filters, grouping, sorting, visible fields, and layout for one placement.
- **Record properties:** the actual operational data managed by a tool.

Configuration must have schema validation, normalization, and safe defaults. Missing or invalid optional configuration should not cause data loss. A view configuration must not be used as a hidden substitute for record-level properties.

Settings subscriptions for profile, global config, Pages, Nodes and user capabilities must surface read failures independently and support re-subscription. Focus, Goals, Workout and Measurement association lookups must keep Node and Task/Goal read errors separate and provide a retry that re-establishes the relevant listeners; one successful association listener must not clear another listener's error. A subscription retry must not discard unsaved preference, Dashboard or Page drafts. On authenticated-user changes, Settings clears prior-owner profile, preference, Page, Node, capability and Dashboard state before rendering the new owner's snapshot. Saving profile/config must remain disabled until both profile and authoritative config snapshots are loaded and while either profile/config read is in an error state; Page and capability mutations must not proceed against failed source subscriptions.

## 9. Dashboard and Calendar

### 9.1 Dashboard

Dashboard is a fixed system area. It renders saved layout/widget configuration; editing that configuration belongs in the appropriate configuration interface.

A dashboard widget or data source should reference the relevant tool, Node, or record scope explicitly. It must not duplicate source records or maintain totals that can drift from source data when those totals can be derived reliably.

The existing Dashboard configuration approach should be retained and evolved incrementally. Do not assume that every widget already uses the future Tool Registry contract.

### 9.2 Calendar

Calendar is a fixed system area and a presentation surface for calendar-related data. Current calendar-event records may be standalone or carry independent optional `pageId` and `nodeId` associations. The event editor exposes both associations separately; neither implies exclusive ownership, and an event may be linked to both. Event details resolve and display the associated Page/Node names. Archiving a Node does not erase the event association or the Node record.

Calendar views must respect configured calendar system, locale, time zone, date/time formatting, and first day of week. Time conversion and recurrence rules belong in shared domain/application logic, not duplicated across screens.

## 10. Legacy Tool Migration

Existing specialist routes include Timetables, Study, Pomodoro, Exercise, and Habits. These are current application surfaces, not proof that the target registry-based runtime is complete.

For each tool, migrate incrementally:

1. Inventory the current interface, data model, persistence behavior, and routes.
2. Define the tool contract and specialized record model.
3. Define standalone and Page-embedded view behavior.
4. Preserve existing record IDs and history where possible.
5. Add an explicit, repeatable migration only where storage changes are necessary.
6. Verify old and new views against the same source records or validate the migrated result.
7. Retire or redirect the legacy route only after replacement behavior and data integrity are verified.

### Study/Work legacy import contract (implementation on PR #91; verification pending)

Legacy `studyPrograms`, `subjects`, `studySubjects`, `studyContents`, and `study` rows are imported as general-purpose Nodes with `moduleKey: "study"`, not as Pages or activity records. The import uses deterministic IDs derived from source collection and source document ID, resolves parent references across the legacy collections to rebuild arbitrary-depth Node parent/path relationships, and stores `legacySourceCollection`, `legacySourceId`, and the original `legacyData` on each imported Node. Source collections are never deleted or modified. A completion marker makes completed imports no-ops; deterministic IDs make partial failures safe to retry. Broken/cyclic parent references are preserved in `legacyData` and imported at the root rather than silently dropped. Verify the hierarchy, retry and source-preservation contract before marking P2C-05 complete.

Never silently discard history, duplicate records, or reassign records simply because a tool is moved into a Page. Maintain a rollback/recovery plan for data migrations.

## 11. Testing and Verification Strategy

Testing should validate domain invariants first, then data operations, then integrated user workflows.

Minimum architecture test areas:

- Page hierarchy: create, nest recursively, reorder, move, reject cycles, archive/trash/restore.
- Node hierarchy: parent validation, cycle prevention, path derivation, descendant path updates.
- Separation of Page and Node hierarchies.
- Tool registry key resolution and configuration validation.
- Standalone tool launch and Page-embedded view rendering.
- Multiple views reading and updating the same underlying record.
- Per-view configuration isolation and global defaults.
- Record association defaults and general/unassociated records.
- Page move preserving record associations and Node relationships.
- Page deletion preserving underlying records and shared references.
- Owner-scoped reads/writes and Firestore security rules.
- Dashboard and Calendar normalization, date/time behavior, and persistence.
- Legacy-route compatibility and migration/rollback behavior.

Pure domain rules should be testable without Firebase or React where practical. Automated tests and build checks do not replace authenticated end-to-end testing or Firestore rules verification. The actual evidence and remaining gaps belong in `CURRENT_VERIFICATION.md`.



## 12. Migration and Change Rules

### 12.1 Migration idempotency and backup completeness

- A migration must be safe to retry after any individual record write fails. Target identity must be deterministic from the migration scope and source record identity, or equivalent per-record checkpoints must provide the same guarantee.
- Before creating a migrated record, reuse a matching prior import when its source metadata and target Page association identify the same source record. Do not create another copy merely because an older importer used an auto-generated document ID.
- Migration source records remain intact until a separately approved retirement step. Import completion markers are written only after all records have been processed; markers alone do not make a partial run idempotent.
- A user backup must enumerate every current and compatibility collection/document family, including configuration documents and nested Node values/activity. The export inventory is explicit, tested, and updated whenever a data owner adds a persisted family.
- A backup/export is not a restore or migration rehearsal. Do not claim recoverability until a safe-account restore test has been performed.



- Prefer additive, reversible changes where practical.
- Preserve existing user data and history.
- Page reparenting/moves must not mutate record associations. Permanent deletion is the explicit exception: detach only references to deleted Page IDs, preserve the underlying records, and retain associations to surviving Pages.
- Do not replace working legacy routes before the new runtime is verified.
- Use explicit schema versions or migration markers when a data transformation requires them.
- Validate migration results and keep a recovery/rollback plan.
- Avoid speculative collection fragmentation; choose storage from real query and security requirements.
- Update this architecture when an intentional design decision changes, and update verification separately when implementation evidence changes.

## Node archive and restore ordering

Archiving a Node is rejected while it has active descendants, so active descendants cannot become hidden beneath an archived ancestor. Restoring an archived Node is also rejected while any ancestor remains archived. Restore the hierarchy from the highest archived ancestor downward. Both checks derive ancestry from authoritative `parentId` links; missing ancestors and cycles fail closed. Node values, activity, and stable IDs remain untouched by archive/restore operations.


## Page archive and Trash state

Page archive is a non-destructive subtree operation. The root is marked `archived`; descendants newly hidden by that operation receive `archiveRootId`, so restoring a root only clears the matching archive operation. Independently archived descendants remain archived and become separately restorable after their parent is restored. The Archived Pages surface lists only top-level archived roots. Trash remains separate: `archivedBeforeTrash` records each Page's prior archive state, `trashedAt` controls the 30-day retention window, and restore only changes Pages that are actually in Trash. Already-trashed descendants retain their original retention timestamps. **This is the required contract, not a verified implementation claim:** current `restorePage` can also untrash descendants that were independently placed in Trash (AUD-043); the regression must pass before this lifecycle contract is accepted.

Analytics date windows must be derived from the configured timezone's local date key, then shifted using UTC calendar-day arithmetic. Avoid mutating host-local `Date` objects for user-facing date windows because the host timezone and DST rules may differ from the user's configured timezone. The required UI contract is that Page Runtime, Page Builder, Settings Hub and the authenticated profile gate surface subscription failures separately from mutation errors and provide retry paths that preserve local drafts. **This is not fully implemented:** Dashboard subscription failures, SystemPreferences drafts, NodeDetail drafts and Page configuration drafts have confirmed gaps (AUD-044/AUD-054/AUD-089/AUD-094).


## 16. Layered implementation and file ownership

ClarityOS is developed in dependency order: product/audit → architecture contracts → UX → UI system → frontend shell → authentication → database/backend → core Pages/Nodes/Tools platform → feature modules → Dashboard integration → product-wide hardening → release.

The active sequence and phase exit gates live only in docs/MASTER_DEVELOPMENT_ROADMAP.md. The primary owner of each current file is recorded in docs/FILE_OWNERSHIP_MATRIX.md. A file is frozen after its owner phase passes acceptance. Later phases consume its stable interface rather than repeatedly redesigning it. Reopening a frozen file is permitted only for a reproduced defect, security/data-integrity issue or approved contract change, with a recorded reason and regression coverage.

### Current architecture reconciliation

- The current source tree contains both legacy specialist screens/data access and the newer Pages, Nodes, Tool Registry and shared Activity model. Legacy code is compatibility evidence, not automatically a second approved product implementation.
- New feature persistence must use the agreed domain repository boundary; do not add new feature APIs to src/lib/data.js while its Phase 6 compatibility-adapter boundary is being defined.
- src/components/PageCapabilityRuntime.jsx currently hosts multiple Tool implementations. Phase 7 must separate shared runtime contracts from feature-specific modules before Phase 8 expands them.
- Pages is the canonical Page Builder. Settings owns global system preferences, data management and Dashboard configuration only; duplicate Page management and duplicate preference editors are to be consolidated.
- Keep the accepted Page/Node hierarchy separation, shared-record identity and additive migration/backup invariants. Do not perform a schema migration merely to make the source tree look cleaner.


## 17. Approved product constraints for subsequent architecture work

- **Node lifecycle (D-015):** archive/restore only in the first release. Retain Node documents, values, activity and references; do not add permanent deletion or recursive cleanup.
- **Reminder semantics (D-016):** recurrence and reminders are separate. Repeat controls recurrence; reminder-time fields do not imply delivery. A delivery service requires an explicit scheduler, permission, offline and retry contract.
- **Page navigation (D-017):** navigation promotion is presentation-only. A visible child may appear at root/nearest visible level while its actual parentId remains unchanged.
- **Legacy compatibility (D-018):** routes and source records remain until a replacement and migration are verified. No destructive migration is implied.
- **Timezone (D-020):** new accounts resolve device timezone with Asia/Kolkata fallback; saved user preferences take precedence and are never automatically rewritten.
- **Localization (D-021):** English is fully supported for the first release; other languages are explicitly partial. Do not infer complete RTL or translation coverage.
- **Page surface identity (D-022):** prevent duplicate same-key Page capability and Tool View rendering. The Tool View is the configurable presentation for record-oriented features; underlying record identity remains shared.
- **Calendar system (D-023):** Gregorian is the first-release primary grid. Secondary Hijri display is supported where verified; primary Hijri selection must remain unavailable until a true grid and date mapping are verified.

D-019 is accepted: universal core Nodes are authoritative for Study/Work. Phase 7 owns the idempotent migration; no migration is authorized during Phase 0.


## 18. Study/Work namespace and account recovery decisions

- **Study/Work (D-019):** the universal core Node namespace is authoritative. The study namespace is legacy compatibility data. Phase 7 must migrate with stable IDs, parent/path integrity, fields, values, activity, Page associations and external references preserved; migration is idempotent and recoverable.
- **Account recovery (D-024):** password-reset capability is required for the first production release. Email verification is not required for the initial single-owner product. Password-reset UI must not disclose account existence; rate limiting and recoverable Firebase errors must be handled.

### 7.15 Date-only, timezone and locale contract

- Persisted date-only values use canonical Gregorian YYYY-MM-DD keys. They are calendar dates, not UTC timestamps and not host-local midnight instants.
- Convert an instant to a date key only with an explicit configured IANA timezone. When the preference runtime is ready, callers pass the resolved timezone; the document dataset is a compatibility fallback, not a substitute for preference readiness.
- Date-key validation rejects impossible dates. Date-key arithmetic (shiftDateKey, daysBetweenDateKeys) uses UTC calendar ordinals so DST transitions and the browser/CI host timezone cannot skip or duplicate a day.
- daysUntil compares date keys in the configured timezone. formatDate formats date-only keys without shifting the represented calendar date; timestamp/Date inputs are instants and are formatted in the configured timezone.
- Calendar month-grid cells expose a canonical key. Consumers must use that key for persisted associations and comparisons; do not recompute a date-only key from a host-local Date cell. New isSameDay call sites pass date keys or an explicit timezone; the no-timezone overload temporarily preserves host-local behavior for existing consumers until their owner phases migrate them.
- Weekday labels and date presentation use the configured locale. Gregorian date keys remain the persistence identity when a secondary Hijri display is enabled. The primary calendar remains Gregorian until a true Hijri month grid is implemented and verified (D-023).
- Reminder recurrence, Calendar screen state, Hijri conversion and date-sensitive feature views must consume these shared contracts. Their UI/domain integration remains assigned to the relevant feature-owner phases; this section does not claim those consumers are already migrated.

### 7.16 Firebase initialization and owner-scoped access contract

- The application uses one Firebase default app instance. Initialization reuses an existing default app during Vite hot-module replacement rather than calling initializeApp a second time.
- Auth and Firestore clients are derived from that same app instance. Emulator connections are configured only for the newly initialized app and only when VITE_FIREBASE_EMULATORS is exactly true; production builds must not enable emulator endpoints.
- VITE_FIREBASE_* values are browser-visible Firebase Web configuration, not server secrets. Never place service-account credentials, private keys, Admin SDK credentials or other secrets in VITE_* variables or client bundles.
- Persistent application data is scoped below users/{uid}/.... The authenticated UID is the ownership boundary; caller-provided identifiers are not authorization. Firestore rules independently require an authenticated request whose UID matches the path UID.
- Client data modules must construct paths under the owner-scoped root and must not create top-level user data collections. Cross-owner reads/writes are denied by rules, not merely hidden by UI.
- Backup export/restore uses an explicit manifest of owner-scoped collections and singleton documents, including nested Node values/activity. Adding a persisted collection or singleton requires updating the manifest and its tests in the same change. Restore is additive, validates IDs and payload shape, and is retry-safe; it never overwrites existing documents.

### 7.17 Stable identity, retries and failure semantics

- A distinct user create action allocates its stable attempt/document ID before the first write. Retrying the same unchanged action reuses that ID; a new intentional action receives a new ID.
- Create-if-absent transactions must not overwrite an existing record or an edit made after the first successful write. Do not infer failure from a lost response and allocate a replacement ID.
- Multi-step operations report partial completion explicitly. A success message is shown only after the relevant persisted operation has been acknowledged; a failed later step must not be presented as a complete workflow.
- Migration identity is deterministic from source collection/document identity and migration scope, or equivalently protected by per-record checkpoints. A migration marker is written only after complete validation and processing. Source records remain intact until a separately approved retirement.
- Read/subscription errors and mutation errors are separate states. Retry re-establishes the failed read/listener without silently clearing another error or discarding an unsaved local draft. Partial snapshots are not presented as complete data.

### 7.18 GitHub Actions token permission contract

- Every workflow declares explicit least-privilege permissions. The default for verification and read-only smoke workflows is contents: read; do not rely on GitHub's repository-wide default token permissions.
- The current CI workflow only checks out source, installs dependencies, runs tests/builds, starts local Firebase emulators and uploads test artifacts. It does not need repository write, pull-request write, deployment, package publish or OIDC permissions.
- The current production-smoke workflow checks out source and tests the already deployed Hosting URL. It does not deploy and does not need write or OIDC permissions.
- If a future job genuinely needs GitHub API writes or cloud identity federation, grant only the required permission at that job level and record the reason. For OIDC-based deployment, id-token: write is restricted to the deployment job; it is not a workflow-wide default.
- Never expose deployment credentials to fork-originated pull requests. Do not use write-all, contents: write or broad repository permissions as a convenience.
- Phase 10 applies the approved policy to ci.yml and Phase 11 applies it to production-smoke.yml. This architecture decision does not modify those workflow files during Phase 1.

### 6.6 Dependency direction and import boundaries

The intended dependency direction is inward and acyclic:

1. Presentation components depend on application use cases and view models; they do not own persistence, migration or domain invariants.
2. Application use cases coordinate domain rules and data interfaces. They own workflow orchestration, not Firebase SDK initialization.
3. Domain modules are deterministic and framework-independent. They do not import React, Firebase SDK modules, browser globals, routing or storage APIs.
4. Data modules implement persistence/query boundaries and may depend on domain contracts. They do not import presentation components.
5. Infrastructure owns Firebase initialization, emulator wiring, environment handling, build/test/hosting configuration and concrete adapters.

Cross-cutting utilities (date keys, preference normalization and validation) remain pure modules. A module may depend on a lower-level shared contract, but must not create a circular dependency or import a higher-level feature surface. Feature-owner phases may migrate existing violations when touching their owned files; Phase 1 does not authorize a repository-wide rewrite.

### 7.19 Shared asynchronous and validation state contract

- Read operations distinguish initial loading, ready-with-data, ready-empty and failed states. A failed query is never rendered as an empty collection, and a partial snapshot is never labelled complete.
- Mutation operations distinguish idle, submitting, acknowledged-success and failure. Success feedback follows a persisted acknowledgement, not a local optimistic assumption.
- Validation errors are associated with the relevant field or operation, preserve the user's draft and provide a clear correction path. Invalid data is rejected at the application boundary and revalidated at persistence boundaries where required.
- A read retry re-establishes the failed read/subscription and preserves valid cached data and unrelated local drafts. A mutation retry reuses the original stable operation/document ID; it does not create a second record because the first response was ambiguous.
- Error presentation is actionable but does not expose stack traces, credentials, private record contents or raw provider internals. Diagnostic logs must omit authentication tokens, secrets and unnecessary personal data.
- Loading, empty, validation and error states must be keyboard/screen-reader accessible and consistent across Page, Node, Tool and system-area surfaces. Visual implementation belongs to the UX/UI/frontend owner phases; this section defines the state semantics.

### 6.7 Existing dependency deviations and owning phases

The audited main baseline is not yet a fully enforced application-service architecture. The following direct dependencies are known and are not silently treated as compliant:

| Current deviation | Primary owner phase | Required disposition |
|---|---:|---|
| PreferenceRuntime, Sidebar, SystemPreferences, Settings and SettingsHub call data/config modules directly | Phase 10 (Phase 4 parked; earlier only if a reproduced scoped blocker) | Introduce/consume application-level preference and navigation use cases without changing persisted contracts. |
| ProfileSetup performs profile/config/Page writes directly | Phase 5 | Route account bootstrap through an identity/onboarding use case with partial-write recovery. |
| Pages, NodeDetail, StandaloneTool, PageCapabilityRuntime, NodeCapabilityDataEditor, NodeFieldBuilder and NodeFieldValueEditor call data modules directly | Phase 7 | Put lifecycle, record and Tool operations behind application use cases; retain domain validation as pure logic. |
| Calendar, Study and legacy Exercise/Habits/Pomodoro surfaces call data modules directly | Phase 8 | Migrate only as each canonical feature workflow is implemented; preserve legacy compatibility until replacement acceptance. |
| Dashboard calls data modules directly | Phase 9 | Introduce bounded Dashboard query/use-case boundaries with explicit read-error states. |
| Data-layer Page/Node modules import application helpers for multi-step lifecycle/path writes | Phase 7 | Resolve the direction explicitly: application orchestrates repository/data ports; data adapters must not depend on application services. Preserve chunk retry and deletion recovery behavior. |

The current core domain modules (Page tree/lifecycle, Node tree and progress rules) are pure and have no React/Firebase imports. Application helpers depend on domain rules. The listed deviations are known owner-phase work, not permission for a broad Phase 1 refactor. A phase may only change files it owns or reopen a dependency with a recorded reason and regression coverage.



**Current execution checkpoint (2026-12-30):** Phases 0–3 and 5 accepted, Phase 4 parked, Phase 6 database/backend next. See the master roadmap and V1 beta plan; no phase or production gate is bypassed. The expanded user-approved vision is assigned to Phases 12 and 14.

## 19. Future guided experiences and offline operation

Keep the existing layered architecture: presentation → application use cases → pure domain contracts / data ports → Firebase or approved infrastructure. Preserve separate Page, Node, Capability, Tool, Tool View and Record identities. A template is versioned configuration, never executable code or a duplicate operational record. A guided catalog is distinct from owner-owned progress. Preview stable IDs before creating template-derived records; retries must not duplicate data. Asset metadata includes provenance/license, accessible fallback and review state. TypeScript may be adopted incrementally at new boundaries under owner-phase review, not through mass conversion.

See `docs/GUIDED_EXPERIENCES_SPEC.md` for the Phase 12 content and accessibility requirements.

For future installable/offline operation, distinguish cached, pending and server-confirmed state. Require trusted-device consent, account-switch isolation, cache clearing policy, explicit conflict outcomes and verified recovery. Do not claim local-first encryption from a basic Firestore cache.

## Personal beta persistence update

Use the v5 envelope with the v4 codec and bounded Dashboard adapters in docs/DATABASE_SCHEMA.md §6. Retain v2–v4 imports. Page dates are independent children, with embedded fallback and no bulk migration. Serialize timetable activation through the owner meta pointer while retaining legacy flags.

## V1 attempt and date contracts

A mounted creation form holds an attempt ID through failed saves for unchanged input. The Firestore transaction creates a missing record and leaves an existing record untouched. A confirmed success releases the ID for another intentional entry. This does not persist unsaved drafts across closing a tab. Calendar uses the visible date-key range for task deadlines independent of creation date. Grid keys are civil dates. Focus display recomputes from a wall-clock deadline while running. Closing the tab ends the live timer.

Task completion and creation of the next recurring activity share one owner-scoped Firestore transaction. The parent retains nextOccurrenceId across reopen and retry. Daily and weekly intervals use calendar keys. Monthly advancement clamps to the last valid day of the target month. Habit check-ins use a deterministic date ID and create-once transaction. Offline transaction failures require retry.

Legacy migration reads authoritative source documents from the server and uses document IDs as identity. Shared habit and check-in destinations are Page-independent for new imports. Transactions only extend existing links when source identity matches. See docs/DATABASE_SCHEMA.md for recovery and backward compatibility.

### Calendar booking checks

Calendar uses local civil minutes within a 24-hour planning grid. Timed events and tasks without estimates reserve 30 minutes. Completed sessions keep their slots. Free minutes subtract the union of booked intervals. Only unfinished tasks move. Moving keeps the task ID and filters stale rankings by due date, so immediate undo can restore the prior rank unless someone edited the order.

Capture and move read each affected day revision before querying server-side tasks and reminders inside the transaction callback. A competing planner commit increments that revision and forces retry. Schedule changes and priority order updates merge different fields. This serializes planner writes only. Concurrent event edits, legacy clients and imports can still introduce overlaps. Cross-window moves check availability on save. No background rollover runs.

Monthly reminders use the original day or the last day of a shorter month. Yearly February 29 reminders use February 28 in common years and resume February 29 in leap years. Monthly tasks use metadata.startDate as the anchor. A missing historical anchor falls back to the current due date. No historical occurrences are generated.

### Timer recovery

Focus and Timer use tab session storage scoped to owner, Page, placement and tool. Pomodoro uses its own key. Records include the activity ID, start time, context label or linked Node and, for countdowns, deadline, phase, durations, remaining seconds and cycle count. Session storage can contain personal labels. Account changes clear timers. Closing a tab or blocking storage can prevent recovery. There is no synchronization of active sessions between devices.

On recovery, elapsed Timer continues from its start. Focus and Pomodoro calculate remaining seconds and pause for review. Expired countdowns require explicit completion after recovery. Reset discards the attempt and cycle. Focus advances the count only after saving, uses a long rest every configured cycle, and waits for Start between phases. A pause preserves the cycle. Presets restart it. Stable IDs and create-only transactions prevent a retry from rewriting previous history.
