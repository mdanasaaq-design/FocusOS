# FocusOS — Master Development Roadmap

**Owner-approved strategy:** complete the existing FocusOS product without rebuilding it.  
**Last reconciled:** 2026-12-24  
**Current active phase:** Phase 5 — Authentication and user identity  
**Phase 4 disposition:** Parked by explicit product-owner instruction; it is not marked complete and is not a dependency gate for the new sequence.

## 1. Product quality standard

Every implementation is assessed against all three dimensions:

- **Engineering:** reliability, security, persistence, data integrity, recovery, performance and maintainability.
- **Product:** solves a real user problem; workflows integrate coherently without duplicate features or records.
- **Experience:** intuitive navigation, consistent interaction, responsive layout, accessibility and clear feedback.

A screen or successful build alone is not completion. Verify the full user workflow and relevant failure/recovery paths.

## 2. Operating rules

1. GitHub is source of truth. Inspect the live branch, commit, callers, tests and full diff before edits.
2. Preserve existing working code and user data. Repair/reuse; do not rebuild.
3. Work one active phase at a time. Start from verified completed work; do not repeat completed planning or implementation.
4. Phase 4 is parked. Do not continue its former shell/navigation/preferences scope or make its exit gate a blocker. Unresolved items are reassigned to the owning later phase below.
5. Every file has one primary owner in docs/FILE_OWNERSHIP_MATRIX.md. Reopen frozen files only for reproduced defects or necessary contract changes.
6. Update affected active Markdown documents in the same implementation batch. Current documents must describe current decisions/status/pending work only; historical evidence belongs in docs/archive/ or CHANGELOG.md.
7. Preserve Page/Node hierarchy, associations, lifecycle, owner scope, Auth boundaries, backup compatibility, timezone and locale contracts.
8. No production deployment, Firestore rules deployment, destructive migration or production-data operation without explicit approval.
9. Report verified, implemented-unverified, partial, defective and blocked accurately. Never claim completion from code presence or a build alone.

## 3. Verified completed work

- **Phase 0 — Product definition and repository audit:** complete; exit gate accepted 2026-12-21.
- **Phase 1 — Architecture and engineering contracts:** complete and merged (PR #93).
- **Phase 2 — UX and information architecture:** complete and merged (PR #94, 2b3b918).
- **Phase 3 — UI and design system:** complete and merged (PR #95, 24c8b1f); locale-fallback correction merged via PR #96 (c1dc9be).
- Existing product implementation remains the starting point. Audit findings are pending work assigned below, not permission to rebuild all features.

## 4. Active and pending sequence

### Phase 4 — Frontend application foundation
**Status: PARKED — explicit product-owner direction; not accepted as complete.**

Do not continue the former Phase 4 implementation branch or attempt its exit gate as a prerequisite. PR #97 remains open and unmerged. Its previous authenticated Playwright run had 13 passes and 20 failures; the recorded common symptom was Pages navigation not found after sign-in, with root cause not established. Preserve that evidence in CURRENT_VERIFICATION.md. Do not merge PR #97 or use it as the base for new work without a separate review/decision.

The former Phase 4 work is redistributed, not forgotten:
- Auth/session and UID isolation → Phase 5.
- Persistence/schema/query/backup contracts → Phase 6.
- Page/Node/Tool lifecycle, dirty drafts and navigation context → Phase 7.
- Feature-specific date/time and workflow behavior → Phase 8.
- Dashboard preference/data integration → Phase 9.
- Remaining shell, responsive, accessibility, preference presentation and cross-route polish → Phase 10.
Only address a parked Phase 4 defect earlier if it directly blocks a scoped task or creates a security/data-loss risk; keep the fix narrowly scoped.

### Phase 5 — Authentication and user identity (ACTIVE)
**Dependency:** accepted Phase 1 architecture and existing Firebase/Auth baseline; Phase 4 is not a prerequisite.

Purpose: make identity and onboarding reliable before expanding data workflows.

Scope:
- Verify sign-in, account creation, sign-out, remembered sessions and protected routes.
- Clear prior authenticated state before a changed UID is published; prove A-to-B switching cannot leak account data (AUD-049).
- Fix onboarding partial-write recovery and stable retry identity; mark complete only after required writes succeed (AUD-028/AUD-031).
- Implement password reset with non-enumerating user-facing behavior (AUD-040/D-024).
- Verify loading, permission/network errors, recovery and retry.

Exit gate:
- Auth emulator/browser flows pass for sign-in, sign-up, sign-out, restoration and protected routes.
- UID switching clears all user-scoped state before mounting the next account.
- Onboarding retry is idempotent and cannot create duplicate first Pages or falsely report completion.
- Password reset behavior is verified and does not disclose account existence.
- No unresolved P0 auth/security issue.

### Phase 6 — Database and backend foundation (QUEUED)
**Dependency:** Phase 5 accepted.

- Reconcile existing Firestore schema, indexes, repository boundaries and owner-scoped security rules; retain working contracts.
- Verify unauthenticated and cross-owner access denial.
- Isolate legacy data access behind compatibility adapters.
- Verify backup manifest, export, additive restore, retry and migration preservation.
- Preflight oversized restore documents before writes (AUD-056).
- Establish concurrent-write export consistency (AUD-061).
- Preserve Firestore Timestamp values through backup round-trip (AUD-064).
- Bound Timetable activation and completion reads (AUD-065/AUD-066).
- Bound Dashboard legacy collection subscriptions (AUD-072).
- Migrate Page daily values to bounded per-date storage with compatibility and backup coverage (AUD-082).

Exit gate: owner isolation and data-boundary tests pass; backup/restore and migrations are retry-safe; no known data-loss or cross-user access defect.

### Phase 7 — Core platform and data integrity (QUEUED)
**Dependency:** Phase 6 accepted.

- Page lifecycle, parent restore and independent child Trash-state preservation (AUD-043).
- Atomic/best-effort Node mutation and activity-history contract with stable operation IDs (AUD-055).
- Retry-safe Page, Node, Goal, custom Activity and capability creation (AUD-031/AUD-046).
- Universal Node archive/restore and Study namespace migration preserving IDs, hierarchy, fields, values, activity and references (D-019/AUD-036/AUD-038).
- Shared typed custom-field rendering/validation; File unavailable until storage exists; Duration handled consistently (AUD-047/AUD-059/AUD-067/AUD-080/AUD-081).
- Dirty Page/Node drafts survive remote snapshots; explicit conflict/reload behavior (AUD-089/AUD-090/AUD-094/AUD-108).
- Tool Registry, standalone Tools, Page Tool Views, shared record identity and settings-readiness contracts (AUD-069/AUD-070).
- Resumable Page subtree deletion across 400-document chunks with failure injection (AUD-104).
- Remove legacy code only after callers, data compatibility and replacement behavior are verified.

Exit gate: hierarchy/lifecycle and associations are preserved; operations retry safely; editors do not silently lose drafts; no orphaned records.

### Phase 8 — Product feature completion (QUEUED)
**Dependency:** Phase 7 accepted.

Deliver retained modules as end-to-end vertical slices, in this order:
1. Calendar, events, deadlines and reminders: configured timezone/locale, recurrence edge cases, bounded reads, Gregorian primary grid and optional secondary Hijri display (AUD-030/AUD-084/AUD-086).
2. Tasks and recurrence/reminder semantics (AUD-034).
3. Focus Sessions and Timer: persistent sessions, deadline-based countdown, background resume, long-break cycles and duration validation (AUD-035/AUD-039/AUD-096/AUD-099).
4. Habits: exact long-term streaks, retry-safe creation and history not truncated by recent Activity windows (AUD-062/AUD-063).
5. Goals and progress history, including timezone-consistent dates.
6. Workouts and Measurements.
7. Study/Work compatibility and preservation-first legacy import (AUD-037/AUD-038).
Timetables remain non-primary compatibility surface under D-018. Do not create duplicate specialist tools.

Each vertical slice requires user problem, full workflow, persistence, associations, loading/empty/error/retry UX, domain tests, emulator tests and browser acceptance.

### Phase 9 — Dashboard and cross-feature integration (QUEUED)
**Dependency:** Phase 8 accepted.

- Complete Dashboard configuration and persistence.
- Clean stale Page IDs without changing unrelated widget layout (AUD-024).
- Integrate Pages, Tasks, Calendar, reminders, Focus, Habits and Goals without duplicate records or metrics.
- Use one canonical Task deadline model across Dashboard and Calendar.
- Distinguish empty data from failed reads and provide retry feedback (AUD-044).
- Separate active Task and full streak queries from bounded recent Activity (AUD-050).
- Apply user preferences to meaningful Dashboard outputs once the preference contract is stable.

Exit gate: metrics are accurate/deduplicated, configuration persists, links preserve record identity and Dashboard supports useful action.

### Phase 10 — Frontend completion, accessibility and quality hardening (QUEUED)
**Dependency:** Phases 5–9 provide stable auth, data and feature workflows. Phase 4 remains parked; this phase owns the remaining cross-cutting presentation work.

- Reassess the current shell and route structure against actual product workflows; repair only verified defects.
- Mobile Sidebar inert/focus/Escape/backdrop behavior and storage-failure fallback (AUD-074/AUD-076).
- Page/Tool View context, search ancestor expansion and visible-child navigation (AUD-032/AUD-048).
- Single authenticated preference snapshot and readiness/error lifecycle; no duplicate reads across routes (AUD-030/AUD-073).
- Dirty preference drafts and remote snapshot merge (AUD-054).
- Apply date/time formats, partial-language fallback disclosure, Gregorian-primary/secondary-Hijri policy and RTL logical layout (AUD-051/AUD-083/AUD-085/AUD-086/AUD-087).
- Consolidate global preference editing; Pages remains sole Page Builder (AUD-008/AUD-033).
- Accessible chart alternatives, responsive behavior, keyboard and screen-reader review (AUD-075).
- Full unit/integration/emulator/authenticated browser suites; dependency/supply-chain, lint, performance and bundle/query-cost review (AUD-013/AUD-041/AUD-078/AUD-110).
- Resolve P0/P1 findings and explicitly disposition P2 findings.

Exit gate: no release-blocking accessibility, responsiveness, security, performance or data-integrity defect; exact candidate CI passes.

### Phase 11 — Release and production readiness (QUEUED)
**Dependency:** Phase 10 accepted.

- Validate effective Vite production Firebase configuration and reject emulator/E2E flags (AUD-060).
- Pin Hosting target to Firebase project focusos-7cd08 (AUD-079).
- Harden production smoke diagnostics (AUD-057), align Node runtime (AUD-101), and define/verify Hosting security headers/CSP (AUD-103).
- Verify source provenance, Firestore rules/indexes, backup/recovery and rollback.
- Obtain explicit approval before deployment or production rules/data operations.
- Deploy approved artifacts, run smoke/authenticated checks and record release sign-off.

## 5. Current transition facts

- Default branch: main; accepted main baseline: c1dc9be53ef98b76617a773668d806d283899ca8.
- Phases 0–3 are complete and merged.
- PR #97 is open/unmerged and is parked; no claim is made that Phase 4 is complete.
- Previous PR #97 CI #51566042114 passed verify and Firestore emulator checks but failed authenticated Playwright (13 passed, 20 failed); root cause was not established.
- No new local verification or production deployment was performed for this planning transition.
- GitHub does not expose the local working-tree state; do not assume it is clean.

## 6. Accepted product decisions

D-015 Node archive/restore only for first release; no Node Trash/permanent deletion.  
D-016 Repeat means recurrence; reminder time is metadata until delivery exists and is verified.  
D-017 Visible child Pages remain discoverable beneath hidden parents without changing parentId.  
D-018 Preserve legacy routes/data until replacement is verified; Timetables remain non-primary.  
D-019 Study/Work converges on universal core Nodes with preservation-first migration.  
D-020 Device-detected timezone for new accounts; Asia/Kolkata fallback only when unavailable; never overwrite saved preference.  
D-021 English fully supported first; other languages disclose partial translation/fallback.  
D-022 Prevent duplicate same-key capability and Tool View surfaces.  
D-023 Gregorian primary Calendar grid; optional secondary Hijri display; no primary Hijri selection before a true grid is verified.  
D-024 Password recovery required; email verification not mandatory for initial single-owner release.

## 7. Progress reporting

Report current phase, scoped files, implemented behavior, exact verification evidence, open findings/risks, commit/branch, pull/deployment requirements. Never use overall completion percentages or treat code presence as acceptance.
