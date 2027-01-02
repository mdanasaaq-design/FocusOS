# ClarityOS — Current Firestore Schema and Data Contracts

**[Expanded V1](../prd.md#expanded-v1-planner)** — Backup v5 reads collections in document ID order, up to 100 documents per query. Each batch covers at most four nodes with two history queries each. The final JSON still occupies memory and reads remain best effort. Daily Page entries use an owner-scoped subcollection. No bulk migration runs.

**Last reconciled:** 2026-12-26  
**Repository baseline:** `main` at `c902d0c7ccc6bd89410f7fdfddca53ab865f8923`  
**Status:** Observed current schema inventory for Phase 6 preflight; not a claim that all data contracts are complete or optimally bounded.

This document records the current Firestore layout and the invariants that Phase 6 must preserve. It complements `architecture.md` (domain and lifecycle contracts) and `docs/CONTINUOUS_PRODUCT_AUDIT.md` (specific defects). Where implementation and intended target differ, the discrepancy is explicit.

## 1. Ownership root and authorization

All private user data is stored below:

```text
users/{uid}/...
```

`firestore.rules` grants read/write only when `request.auth != null` and `request.auth.uid == uid`. There is no top-level user-list rule. The rules enforce owner isolation but do not validate document schemas; application/domain validation is responsible for shape and invariants.

Do not move private records outside this owner subtree or weaken these rules without an approved architecture/security change and emulator coverage.

## 2. Current export-manifest inventory

The v5 backup manifest in `src/data/exportManifest.js` currently covers 21 collection families and three singleton documents. This is the current explicit export inventory, not a declaration that every collection is still a primary product surface.

| Collection | Current observed purpose / data family | Notes |
|---|---|---|
| `pages` | User-created Page identity, hierarchy and configuration | Page hierarchy is independent from Nodes. New daily values use a dated child document. Embedded dates remain readable. |
| `activity` | Current Page-capability operational records and shared activity history | Records may reference `pageId` and/or `pageIds`; preserve stable record identity across views. |
| `nodes` | General-purpose hierarchical Nodes | `moduleKey` is controlled; `parentId` is authoritative and `path` is cached. |
| `capabilities` | User-defined capability definitions | Managed through `src/data/userCapabilities.js`. |
| `reminders` | Legacy/reminder event records | Dashboard and Calendar currently use broad reads. |
| `timetables` | Timetable definitions and entries | Non-primary compatibility surface under D-018. |
| `timetableCompletions` | Date-keyed completion maps | Current listeners download all dates; AUD-066. |
| `deadlines` | Legacy deadline records | Dashboard currently reads the full collection; AUD-072. |
| `habits` | Legacy habit family | Preserve until migration/replacement is accepted. |
| `habitLogs` | Date-keyed legacy habit check-ins | Full collection subscriptions remain unbounded. |
| `pomodoroSessions` | Legacy Pomodoro session history | Current Focus capability uses Activity; legacy records remain exportable. |
| `exerciseLogs` | Legacy exercise/workout history | Current Workout capability uses Activity; legacy records remain exportable. |
| `tasks` | Legacy task records | Current Tasks capability uses Activity; migration remains preservation-first. |
| `weightLogs` | Date-keyed legacy weight measurements | Retain until migration and backup coverage are accepted. |
| `prayerLogs` | Date-keyed prayer log records | Preserve existing user data and semantics. |
| `subjects` | Legacy Academics subject records | Do not silently delete during Study/Work migration. |
| `studyPrograms` | Legacy Study hierarchy | Compatibility data pending Phase 7 migration. |
| `studySubjects` | Legacy Study hierarchy | Compatibility data pending Phase 7 migration. |
| `studyContents` | Legacy Study content records | Compatibility data pending Phase 7 migration. |
| `meta` | Singleton/list metadata such as legacy habit definitions and migration state | Contains document-level records, including `habitList`. |
| `migrations` | Per-user migration completion/idempotency markers | Marker state must not claim completion before all target writes succeed. |

### Singleton documents

| Path | Observed purpose |
|---|---|
| `users/{uid}/profile/main` | User profile and onboarding state |
| `users/{uid}/config/main` | Global preferences and Dashboard configuration |
| `users/{uid}/config/tools` | Global Tool defaults |

### Node subcollections

- `users/{uid}/nodes/{nodeId}/values/{dateKey}` — date-keyed Node values.
- `users/{uid}/nodes/{nodeId}/activity/{activityId}` — Node activity/history.

The backup exporter includes both Node subcollections nested within each exported Node. Any schema change must preserve this coverage.

## 3. Core relationships and ownership

### Pages

- Path: `users/{uid}/pages/{pageId}`.
- Page parentage is represented by `parentId`; Page lifecycle/configuration is separate from Node lifecycle.
- Page-scoped presentation may reference Nodes, capabilities, Tool Views and Activity records; it does not implicitly own every displayed record.
- `users/{uid}/pages/{pageId}/values/{YYYY-MM-DD}` holds one map named `values` per day. Verify the parent is live in a transaction before writing. Preserve legacy dates and avoid fan-out writes.

### Nodes

- Path: `users/{uid}/nodes/{nodeId}`.
- `moduleKey` is restricted by the application contract (currently `core` plus legacy `study`).
- `parentId` is authoritative; `path` contains cached ancestor IDs and must be repaired when reparenting.
- Node values and activity live in per-Node subcollections, not in the Page hierarchy.
- First-release Node lifecycle is archive/restore only under D-015; do not add Node Trash or permanent deletion without a new owner decision.

### Page Trash and recovery

A Page archive records a shared `archiveActionId` only on newly archived Pages. Restore processes descendants first, restores only the matching group and leaves trashed Pages alone. An archived legacy Page without an action ID is restored individually. The root remains archived until the last restore chunk.

A new Trash operation assigns a common `trashActionId` and saves `archivedBeforeTrash` alongside `trashedAt` on newly affected Pages. Already trashed descendants retain their original timestamps and action. Restore matches that action and restores the archive flag. For legacy rows without an action ID, match the same stored timestamp conservatively. Restore the parent first. Restore and permanent deletion process descendants before ancestors to keep a retry path to any remaining branch. Records shown on Pages survive deletion with their unrelated associations intact.

### Activity and shared records

- Path: `users/{uid}/activity/{activityId}`.
- Activity records have stable IDs and domain fields such as capability/type/title/date/status, optional Page association and metadata.
- A record can be associated with one Page or shared through `pageIds`; views must not duplicate the record.
- Page association changes must preserve the primary `pageId`, association list and history according to the Activity contract.

### Custom capabilities and Tool settings

- Custom capability definitions are stored in `users/{uid}/capabilities/{capabilityId}`.
- Global Tool defaults are stored in `users/{uid}/config/tools`; Page-specific Tool View configuration belongs to the Page configuration.
- Tool configuration is not a duplicate of operational records.

## 4. Current query/index boundary

Current `firestore.indexes.json` contains one Activity composite index:

- Collection group: `activity`
- Fields: `pageId ASC`, `date ASC`

### Phase 6 read inventory

| Caller | Query and limits | Compatibility |
| --- | --- | --- |
| Calendar | Visible 42-day grid for due dates. One-off reminders use the same interval, unioned with daily, weekly, monthly and yearly anchors. | Future repeats and completed, deleted or unrelated tasks are filtered locally. Older anchors still recur. |
| Dashboard | Active timetables, today’s Pomodoro sessions, 30-day exercise and completion windows, deadlines from chart start, upcoming or repeating reminders. Activity is limited to the latest 2,000 dated records within 90 days. | Habit history advances in 30-day windows while a streak continues. Do not infer lifetime totals from the dashboard window. |
| Timetables | Complete schedule list in ID pages of 100. One completion document per selected date. | Active selection, deletion and completion bounds are specified below. |
| Page and associated Tool Views | Separate primary Page and array membership queries, each ordered by document ID, 100 per page. Merge by actual document ID. | Keep legacy primary-only and shared links. A moved boundary replaces downstream listeners. |
| Standalone Tool Views | Capability filter for up to 30 keys. All-history and analytics views page by ID. | No implicit record cap. A complete history still costs reads proportional to matching records. |
| Legacy Tasks, Subjects, Exercise, Pomodoro, Habits and Weight | Unordered generic lists and date maps use ID pages of 100. | The Pages and Nodes navigation trees still require complete hierarchy snapshots. Study subscribes once to its module and reads no per-leaf values on tree changes. |
| Settings and migration | Four server counts plus Habit definitions and marker. Explicit imports page source rows and matching Activity metadata by ID. | Existing records are indexed locally by source identity. No migration runs while reading counts. |
| Backup | Page every registered collection and nested history by ID, 100 per request. Read four child histories at a time. | Preserve v2–v4 input and v5 recovery. Export still materializes the complete JSON. |

The shared pagination adapter waits for server-confirmed snapshots. It cannot guarantee fresh results offline. Each full-history listener adds a target per batch, including a final empty target at exact multiples. Check server costs before large-scale publication. No index change is included. Emulator success cannot certify production index availability.

## 5. Validation and lifecycle ownership

| Contract | Current implementation authority |
|---|---|
| Page identity/config/values/lifecycle | `src/data/pages.js`, `src/application/pageLifecycle.js`, `src/domain/pageLifecycle.js` |
| Node identity, hierarchy, path, values | `src/data/nodes.js`, `src/data/nodeValues.js`, `src/domain/nodeTree.js`, `src/application/nodePathWrites.js` |
| Activity identity, association, lifecycle | `src/data/capabilityActivity.js` |
| Custom capability definitions | `src/data/userCapabilities.js`, `src/data/nodeValidation.js` |
| Legacy migration | `src/data/legacyMigration.js`, `src/lib/data.js` legacy helpers |
| Backup manifest/export/restore | `src/data/exportManifest.js`, `src/data/export.js`, `src/data/restore.js` |
| Owner authorization | `firestore.rules` and `scripts/test-firestore-rules.mjs` |
| Required indexes | `firestore.indexes.json` |

Firestore rules currently enforce owner-path access, not per-field schema validation. Domain/application validation must reject malformed data before writes. Distinguish a missing document from a failed read; never translate permission/network failure into an empty collection.

The Firestore Standard maximum document size is **1 MiB (1,048,576 bytes)**. A transaction request is limited to **10 MiB** and transactions have a 270-second maximum duration, a 60-second idle expiration and a 20-second lock deadline. These platform limits are why restore must preflight every serialized target document as well as its transaction chunk. See [Firestore quotas](https://firebase.google.com/docs/firestore/quotas), [document resource limits](https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents) and [transaction limits](https://firebase.google.com/docs/firestore/manage-data/transactions).

## 6. Backup and restore contract

- Current portable backup version is v5. Versions 2, 3 and 4 remain readable. Older clients need a compatible reader before restoring v5.
- The manifest explicitly enumerates 21 collection families and three singleton documents.
- Node values and Node activity subcollections are included. Version 5 also requires one `pageHistory` group per Page with `pageId` and a `days` array. Validate dates, duplicate paths and size before writing. The v4 codec is unchanged.
- Restore is additive: existing target documents are skipped, not overwritten.
- Restore work is split into transactions, with a maximum of 100 records per transaction and an approximate 6 MiB application budget. This is below Firestore's 10 MiB transaction request ceiling but does not replace the individual-document 1 MiB validation.
- V4 records startedAt, exportedAt and best-effort consistency. The codec escapes dollar-prefixed user keys and encodes SDK Timestamps as $timestamp pairs of seconds and nanoseconds. Reserved document fields are stored separately under escaped $fields. Old JSON maps are never guessed to be timestamps.
- Preview and restore check all target paths, UTF-8 document IDs and estimated Firestore document sizes before any transaction. Firestore remains authoritative for wire and index limits. An interrupted restore can leave earlier chunks committed. Retry the same file to add missing records.

### Personal beta query and compatibility contract

Timetable activation requires the server, reads up to 101 active flags and rejects more than 100 without writing. A transaction reads the target and previous pointer at users/{uid}/meta/activeTimetable, deactivates old flags and updates the pointer. Legacy readers continue using active flags. Editing cannot change the active flag. Deletion clears the matching pointer in the same transaction. Completion listeners accept one through 30 calendar days. The meta family already participates in export. The Timetables screen subscribes to one date. Dashboard reads 30 days of completion and exercise data, today's Pomodoro sessions, active schedules, deadlines since the chart window, and future or repeating reminders. Legacy habit history expands in 30-day windows only while a streak crosses the boundary. Existing single-field indexes cover these new query shapes in emulator tests. Production index state remains unverified.

Current forms continue to save `fieldValues`. Where that map is absent, resolve the selected day from its child document first. Only fall back to the embedded date after the server confirms absence. Cached misses wait for reconnect. Dated writes replace one day at its stable path. Repeating the write leaves one document. Older clients can only see the embedded history. Keep a compatible build available before rolling back. Permanent deletion drains Page-owned days in batches of 100. Separate tasks and activity survive.

## 7. Legacy migration contract

`src/data/legacyMigration.js` migrates legacy Tasks, Habits, Pomodoro and Fitness records into Activity. Tasks, Pomodoro, workout and weight IDs derive from source family and record identity. Habit logs also include the habit identity. Per-Page markers track completed linking. Reuse older IDs and preserve edits. Ambiguous previous duplicates stop the import for review. No old copies are deleted. All existing source collections are retained. Imports are additive and may associate one record with a Page or shared Page set.

Phase 6 must define compatibility adapters and read/write boundaries before expanding or changing legacy access. Phase 7 owns the Study namespace migration into universal core Nodes under D-019. Do not delete legacy sources as part of a migration shortcut.

## 8. Original schema/data risks and acceptance references

| Finding | Risk | Required Phase |
|---|---|---|
| AUD-056 | Oversized document may fail after earlier restore chunks have committed | Phase 6 |
| AUD-061 | Export may combine different collection/Node-history snapshots | Phase 6 |
| AUD-064 | Timestamp fields may restore as plain maps | Phase 6 |
| AUD-066 | Timetable completion history is downloaded unbounded | Phase 6 |
| AUD-072 | Dashboard legacy reads are unbounded and can grow with history | Phase 6 |
| AUD-082 | Verify daily partitioning, fallback, export and deletion | Phase 6 |
| AUD-029 | Legacy migration identity/marker behavior across Page scopes needs idempotency guarantees | Phase 6/7 as allocated in roadmap |
| AUD-104 | Large Page subtree deletion may not be resumable after a later chunk failure | Phase 7 |


### Finding-level acceptance matrix

| Finding | Required acceptance evidence before closure |
|---|---|
| AUD-056 — oversized restore document | Build a backup containing one document just below and one above the Firestore 1 MiB limit. The oversized document is rejected during a complete preflight before the first write; no earlier restore chunk is committed. Report the exact offending path and keep restore retry-safe. |
| AUD-061 — export consistency | Simulate create/update/delete activity during export across separate collection families and Node subcollections. The product must either disclose and detect a best-effort export or provide a documented point-in-time mechanism. Do not claim a consistent snapshot based on sequential client reads. |
| AUD-064 — Timestamp round-trip | Round-trip Timestamp values at top level and nested in arrays/maps; verify seconds/nanoseconds and Firestore Timestamp type after restore. Continue to accept existing v2/v3 backups and do not reinterpret arbitrary user maps as Timestamp markers. |
| AUD-066 — Timetable completion reads | Seed many historical completion documents and verify Dashboard/Timetables read only the date-keyed current-day document for the current date/timezone. Verify date-key change when timezone changes. |
| AUD-072 — Dashboard legacy reads | Seed historical records outside the current widget windows. Verify server-side date/status bounds for deadlines, reminders, Timetable, Pomodoro and Exercise; separately specify the Habit streak/history strategy and paginate any historical view. Verify indexes in emulator. |
| AUD-082 — Page daily values | Migrate a Page with long date-keyed values to the bounded per-date storage model; verify dual-read/backward compatibility, idempotent retry, backup/restore inclusion, timezone/date-key semantics and no loss before old embedded values are retired. |

### AUD-061 consistency decision

See docs/DECISIONS.md. The accepted personal beta contract is best-effort export with a visible warning. Writes on a second client may go undetected.

## 9. Phase 6 schema gate

Before changing application code, complete the caller/query inventory and document:
1. Current collection/document paths, fields, references, lifecycle and export coverage.
2. Every repository/gateway caller and the exact data it needs.
3. Server-side filters, ordering, limits, pagination and required composite indexes.
4. Owner-rule and validation boundaries.
5. Compatibility adapter design for legacy collections.
6. Backup versioning, Timestamp encoding/revival and concurrent-export semantics.
7. Backward-compatible migration and rollback for Page daily values.
8. Emulator tests for ownership, query bounds, oversized documents, concurrency, Timestamp round-trip and migration/retry safety.

Do not weaken `firestore.rules`, change production data or deploy indexes/rules as part of the preflight.

## Future data families and release scope

The 21 collection families, three singleton documents and Node subcollections above are observed current schema. V1 uses this existing inventory, not new specialized life-domain collections. Future templates, guide catalog metadata, and shared user-configured activity records may require additional owner-scoped documents only after versioned contracts, query/index and backup manifests, lifecycle, reconciliation, privacy/retention and tests are approved in their phases. Template applications must be stable-ID/idempotent, previewed and written through application use cases. No media stored in a user record; no silent schema migration. AUD-061 remains a pending owner decision; recommend explicitly labeled best-effort non-atomic export within Spark, not a claim of point-in-time recovery.

### V1 recurring task completion

A recurring task may store nextOccurrenceId on the parent activity. A transaction updates the parent and creates one open successor with scheduleId and metadata.generatedFrom linking back to the parent. Reopening retains the link. Legacy reopening checks up to two scheduleId matches for a generated successor. No historic duplicates are rewritten. Reopening does not restore or replace an independently deleted successor. No new collection or composite index is introduced.

### Legacy import integrity on the V1 candidate

New shared habit and habit-log IDs use the standalone deterministic identity even when a Page starts the import. Existing Page-specific and auto-ID destinations are reused by source metadata. Each transaction reads the destination and only adds missing Page links on a matching record. An unrelated destination aborts the import without a completion marker. Existing soft-deleted records stay deleted. No old IDs are rewritten or duplicates automatically merged.

Settings uses count aggregations and the habit screen reads only meta/habitList and the relevant migration marker. Imports require server reads. The matching query uses the default single-field index on metadata.migratedFrom. Explicit imports still read all source rows and matching migration records. Recovery is a retry of the same import after connectivity returns or the identity conflict is reviewed.

### Phase 7 editor writes

Page information saves compare the original fields and values in a transaction, preserving extra keys. When promoting a legacy day, read its dated document first and preserve both historical sources. Write the current map and the owner activity snapshot together using the mounted attempt ID. Dated Node edits compare changed keys against their original values. A capability key such as `meal.tags` is a single map key. A stale conflicting edit aborts the transaction. Neither path needs a bulk conversion of old numeric strings.

### Node child admission

An optional opaque `childRevision` changes on the direct parent in the same transaction as adding, moving in or restoring a child. Archive compares this revision across the server tree read and transaction to reject a concurrent admission. Older clients that omit the revision cannot supply this guarantee. Existing IDs, links and dated subcollections are unchanged. Archive currently reads the namespace to validate authoritative parent links.

### Study namespace compatibility

The Study route creates core Nodes. For existing Nodes whose `moduleKey` equals `study`, the owner can explicitly move them after backup. The operation reads 100 at a time, verifies the source graph and updates a connected tree in one transaction. It keeps every document ID and subcollection in place. `studyOrigin` stores the original namespace, parent and cached path. The new path derives from parent IDs. No background migration runs. Trees larger than 400 items, missing parents, cycles and occupied origin metadata require review. Close older clients before migration to prevent concurrent legacy writes. This operation does not convert separate studyPrograms, studySubjects or studyContents collections.

### Phase 8 planner records

A confirmed preview writes at most 12 owner activity documents atomically. Each ID uses `capture_{attempt}_{index}`. Each record is a normal task with local `dueDate`, `metadata.startTime` (HH:mm), `metadata.estimateMinutes`, `metadata.timezone` and `metadata.captureId`. Repeating a successful attempt leaves later changes intact. The source sentence stays in memory.

One `activity/priority_order_{YYYY-MM-DD}` document per ranked or scheduled day stores the type `priority_order`, local day and optional scheduleRevision and up to three ordered task IDs. This control document is included in activity backup and excluded from activity feeds. A transaction checks the previous order and current task dates. A moved or deleted task is omitted from the display. Completion preserves order.

### Goal steps

Goals keep their activity ID. Optional metadata.why stores the owner's reason. The open, daily, weekly, monthly or yearly period determines measured progress. Manual goal_progress records reference targetId or the legacy metadata.goalId. A goal step is a normal task with source goal, targetId, metadata.horizon (Weekly or Monthly), metadata.contribution in goal units and a dueDate. Completion sets completedAt to the local date key. Reopening clears it. Progress is derived by distinct task ID and completion date. No counter or duplicate progress record is written.

Workout routines use activity type workout_routine. They store exercise defaults and selected areas. Scheduling creates an open task with metadata.routineId and dueDate. Logging creates a workout with a snapshot of the actual sets, reps, kg, duration and selected areas. Scheduling, task completion and recording actual exercise are separate actions. Templates are excluded from training history and Analytics. Volume includes only entries explicitly marked kg.
