# FocusOS — Active Execution Backlog

**Execution authority:** docs/MASTER_DEVELOPMENT_ROADMAP.md  
**Ownership:** docs/FILE_OWNERSHIP_MATRIX.md  
**Current phase:** Phase 5 — Authentication and user identity  
**Phase 4:** Parked by product-owner direction; no Phase 4 implementation/exit gate in the active sequence.  
**Last reconciled:** 2026-12-24

Do not restart completed phases or calculate an overall completion percentage. Historical audits and package plans are traceability only. Work from the current backlog and actual source evidence.

## Completed

- [x] Phase 0 — Product definition and repository audit; exit gate accepted 2026-12-21.
- [x] Phase 1 — Architecture and engineering contracts; merged.
- [x] Phase 2 — UX and information architecture; PR #94 merged as 2b3b918.
- [x] Phase 3 — UI and design system; PR #95 merged as 24c8b1f, with PR #96 correction merged as c1dc9be.
- [x] Retain the existing React/Vite/Firebase application and existing Page, Node, Tool and feature implementations; no rebuild.

## Phase 4 — Frontend application foundation
**Status: Parked — product-owner instruction, not accepted as complete.**

No implementation or closeout work is scheduled in the current sequence. PR #97 remains open/unmerged and its prior authenticated browser failure is recorded in CURRENT_VERIFICATION.md. Do not make Phase 4 the dependency gate for upcoming phases. Carry only directly relevant unresolved contracts into the owner phase listed in the roadmap; do not duplicate tasks.

## Phase 5 — Authentication and user identity (ACTIVE)
- [ ] Inspect current AuthProvider, Firebase initialization, protected route, profile and onboarding implementations and all callers before editing.
- [ ] Verify sign-in, account creation, sign-out, remembered sessions and protected routes using focused tests.
- [ ] Clear/unmount prior authenticated state before publishing a changed UID; test A-to-B account switching, delayed token validation and no cross-account state leakage (AUD-049).
- [ ] Repair onboarding terminology and completion workflow; commit completion only after required profile/config/first-Page writes succeed.
- [ ] Add stable first-Page/onboarding attempt identity and test partial failure, ambiguous acknowledgement and retry without duplicate Pages (AUD-028/AUD-031).
- [ ] Implement Firebase password reset with non-enumerating user-facing states and emulator/browser coverage (AUD-040; D-024).
- [ ] Verify recovery, loading, permission/network errors and retry behavior.
- [ ] Update only current docs and pass the Phase 5 exit gate.

## Phase 6 — Database and backend foundation (QUEUED)
- [ ] Reconcile actual schema, indexes, repositories and owner-scoped rules against accepted architecture; avoid rewriting already-working contracts.
- [ ] Verify owner isolation and unauthenticated/cross-user denial.
- [ ] Isolate legacy data access behind compatibility adapters.
- [ ] Verify backup manifest, export, additive restore and retry behavior.
- [ ] Preflight oversized backup documents before any restore chunk commits (AUD-056).
- [ ] Establish concurrent-write export consistency; do not claim point-in-time recovery without evidence (AUD-061).
- [ ] Preserve Firestore Timestamp types across backup JSON round-trip (AUD-064).
- [ ] Bound Timetable activation and completion reads (AUD-065/AUD-066).
- [ ] Bound Dashboard legacy collection reads and define Habit history strategy (AUD-072).
- [ ] Move Page daily values into bounded per-date storage with backward-compatible migration and backup coverage (AUD-082).
- [ ] Verify migration safety, retry and data preservation; pass Phase 6 gate.

## Phase 7 — Core platform and data integrity (QUEUED)
- [ ] Repair Page restore preserving independently trashed descendants (AUD-043).
- [ ] Make Node mutation/history writes atomic or explicitly best-effort with stable operation IDs (AUD-055).
- [ ] Make Page/Node/Goal/custom Activity/capability creation retry-idempotent (AUD-031/AUD-046).
- [ ] Expose universal Node archive/restore and migrate legacy Study Nodes idempotently (D-019/AUD-036/AUD-038).
- [ ] Standardise custom field types, validation and rendering; required/type validation; no File field until storage exists (AUD-047/AUD-059/AUD-067/AUD-080/AUD-081).
- [ ] Preserve dirty Page/Node drafts across remote snapshots and define conflict/reload behavior (AUD-089/AUD-090/AUD-094/AUD-108).
- [ ] Stabilise Tool Registry, Tool Views, shared records and settings-readiness contracts (AUD-069/AUD-070).
- [ ] Make large Page subtree deletion resumable after failure across 400-document chunks (AUD-104).
- [ ] Remove unreachable legacy code only after callers/data compatibility are proven.
- [ ] Pass Phase 7 gate.

## Phase 8 — Product feature completion (QUEUED)
- [ ] Calendar/reminders: configured timezone/locale, bounded subscriptions, recurrence edge cases, Gregorian primary grid and secondary Hijri display (AUD-030/AUD-084/AUD-086).
- [ ] Tasks: recurring semantics, canonical due dates and honest reminder-delivery scope (AUD-034).
- [ ] Focus/Timer: persistent active sessions, absolute-deadline countdown, background resume and configurable long-break cycles (AUD-035/AUD-039/AUD-096/AUD-099).
- [ ] Habits: exact long-term streaks, retry-idempotent creation and history beyond bounded recent activity (AUD-062/AUD-063).
- [ ] Goals: progress history and timezone-consistent start/progress dates.
- [ ] Workouts/Measurements: complete retained workflows and persistence.
- [ ] Study/Work: universal Node compatibility and preservation-first legacy import (AUD-037/AUD-038).
- [ ] Timetables remain non-primary compatibility surface under D-018; no duplicate specialist feature.
- [ ] Each feature gets end-to-end acceptance and a separate verified disposition.

## Phase 9 — Dashboard and integration (QUEUED)
- [ ] Complete Dashboard configuration/persistence and remove stale Page references safely (AUD-024).
- [ ] Use canonical Task deadline model across Dashboard and Calendar.
- [ ] Integrate Pages, Tasks, Calendar, reminders, Focus, Habits and Goals without duplicate records/metrics.
- [ ] Distinguish empty data from failed reads and provide retry feedback (AUD-044).
- [ ] Separate active Task and full streak queries from bounded recent Activity (AUD-050).
- [ ] Validate cross-feature identity, navigation and user-visible value.

## Phase 10 — Frontend completion, accessibility and hardening (QUEUED)
Phase 4 is parked; the remaining UI work is not a reason to restart it. Implement only as a scoped owner task after underlying auth/data/platform contracts are stable:
- [ ] Reassess shell, navigation, preference readiness and route behavior against actual Phase 5–9 workflows; select only defects that block a concrete user journey.
- [ ] Mobile Sidebar focus/inert/Escape/backdrop behavior and storage-failure fallback (AUD-074/AUD-076).
- [ ] Page/Tool View navigation context and hidden-parent/visible-child behavior (AUD-032/AUD-048).
- [ ] Single preference snapshot, dirty draft merge and date/time/locale/RTL application (AUD-030/AUD-051/AUD-054/AUD-073/AUD-083/AUD-085/AUD-087).
- [ ] Apply saved preferences consistently in Dashboard/Calendar/Settings without duplicate editors (AUD-008/AUD-033).
- [ ] Verify accessible chart alternatives and responsive behavior (AUD-075).
- [ ] Full unit/integration/emulator/authenticated E2E, dependency/security, lint and performance review (AUD-013/AUD-041/AUD-078/AUD-110).
- [ ] Resolve P0/P1 findings and disposition P2; pass quality gate.

## Phase 11 — Release and production readiness (QUEUED)
- [ ] Validate effective Vite production Firebase configuration and reject emulator/E2E flags (AUD-060).
- [ ] Pin Hosting deployment to focusos-7cd08 (AUD-079).
- [ ] Harden production smoke assertions and diagnostics (AUD-057); align Node runtime (AUD-101).
- [ ] Define and verify Hosting security headers/CSP rollout (AUD-103).
- [ ] Verify backup/recovery, rollback, source provenance and release candidate.
- [ ] Obtain explicit approval before deployment or production data/rules operations.
- [ ] Deploy only approved artifacts, run post-deployment smoke and record sign-off.

## Immediate next work

Start Phase 5 by inspecting AuthProvider, Firebase initialization, Gate/protected-route code, onboarding writes and existing auth tests. Reproduce the UID transition and onboarding failure paths before editing. Do not repair unrelated Phase 4 shell navigation while doing this work.
