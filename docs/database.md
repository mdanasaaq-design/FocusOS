# FocusOS — Database and Persistence Reference

**Status:** Source-backed reference. This is not a claim that every legacy collection is active. Inspect current callers before changing or deleting a path.

## Platform and ownership

FocusOS uses Cloud Firestore through the Firebase Web SDK. Initialization is in `src/lib/firebase.js`; persistence helpers are in `src/lib/data.js` and `src/data/`.

All application data must remain under `users/{uid}/...`. Current `firestore.rules` permits access only when the authenticated UID matches the path UID.

## Known document paths

These paths are confirmed in source. Exact fields evolve; inspect the relevant data module before relying on a schema.

| Path | Purpose |
|---|---|
| `users/{uid}/profile/main` | Owner profile and onboarding |
| `users/{uid}/config/main` | Preferences and application configuration |
| `users/{uid}/config/tools` | Global tool defaults |
| `users/{uid}/pages/{pageId}` | Page identity, parent, lifecycle and Page configuration |
| `users/{uid}/nodes/{nodeId}` | Generic Node, parent/path, fields, tracking and capability configuration |
| `users/{uid}/nodes/{nodeId}/activity/{activityId}` | Node history |
| `users/{uid}/nodes/{nodeId}/values/{dateKey}` | Dated custom-field values |
| `users/{uid}/capabilities/{capabilityId}` | User-created capability definitions |
| `users/{uid}/activity/{activityId}` | Generic/legacy capability activity; some tool definitions still use this record model |
| `users/{uid}/tasks/{taskId}` | Dedicated/legacy Tasks records; not necessarily the sole source for all task UI |
| `users/{uid}/meta/habitList` | Legacy habit definitions |
| `users/{uid}/habitLogs/{YYYY-MM-DD}` | Dated habit completion values |

Additional specialist/compatibility collections and paths referenced by current data, migration, export, or lifecycle code include `reminders`, `timetables`, `timetableCompletions`, `deadlines`, `habits`, `pomodoroSessions`, `exerciseLogs`, `weightLogs`, `prayerLogs`, `subjects`, `studyPrograms`, `studySubjects`, `studyContents`, and `migrations/{migrationKey}`. Their active/legacy status varies; `prayerLogs` and some specialist paths have no active UI consumer. Do not migrate or delete them based on this list alone.

## Ownership and relationships

- Pages own workspace metadata and Page hierarchy, not every record displayed within them.
- Nodes own general-purpose organizational entities and their separate hierarchy. Node `path` is derived from `parentId`.
- Specialist records retain domain-appropriate persistence. A view placement is not a copied record.
- Configuration controls presentation/behavior and must remain separate from operational records.
- Page association is not exclusive ownership. Legacy `pageId` and array `pageIds` shapes may coexist; preserve surviving associations and unrelated fields.
- Page reparenting changes the moved Page's `parentId`; it must not rewrite Node hierarchy or record ownership.

## Node hierarchy and values

Node parent-child relationships use `parentId`; cached `path` contains ancestor IDs and is derived data. Use `src/data/nodes.js`, `src/domain/nodeTree.js` and the repair operation rather than editing cached paths independently. Node values are stored separately under `nodes/{nodeId}/values/{dateKey}`; Node activity is nested beneath its Node. `moduleKey` is a controlled namespace.

## Integrity rules

1. Preserve IDs, history and user data.
2. Keep all user documents beneath `users/{uid}`.
3. Keep Page and Node hierarchies distinct.
4. Do not infer ownership from a Page association or view placement.
5. Prefer additive, explicit, idempotent migrations with preview, validation and recovery.
6. Never run migrations automatically at login/startup.
7. Preserve timestamp semantics and tolerate legacy/malformed data conservatively.
8. Keep Firestore batches within platform limits and multi-batch operations retry-safe.
9. Add domain tests and emulator tests for data-layer changes.
10. Check every reader, writer, lifecycle cleanup, rule and index before changing a collection.

## Indexes, export and migration

Composite indexes are maintained in `firestore.indexes.json`; repository presence does not prove production deployment. Inspect `src/data/export.js` before adding export/import behavior.

Every migration must specify source/destination, stable ID strategy, deduplication, idempotency, preview/consent, source preservation, partial-failure recovery, rollback boundaries and post-migration validation. No production backup schedule or restore guarantee is established by this document.
