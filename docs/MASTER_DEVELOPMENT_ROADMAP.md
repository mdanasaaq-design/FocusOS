# ClarityOS — Master Development Roadmap

**Last reconciled:** 2026-12-30  
**Execution authority:** this document is the sole active phase sequence.  
**Product goal:** a configurable, motivating personal operating system that lets a person plan, act, learn, track and reflect across their life.  
**Active engineering phase:** Phase 8 — core product workflows. Phases 0–3 and 5 are accepted; Phase 4 remains parked.
**Original beta target:** December 31, 2026 personal beta, defined in [RELEASE_V1_2026-12-31.md](RELEASE_V1_2026-12-31.md). The target is conditional on acceptance tests, not a promise of a complete public product.

## Expanded V1 delivery order

Use the [planner acceptance scenarios](../prd.md#expanded-v1-planner) for full V1. The milestone table below tracks increments within that release. Earlier December gates apply to the beta only.

| Phase | Deliver in order | Exit evidence in addition to existing gates |
| --- | --- | --- |
| 6 | Bound backup reads, test recovery, address growing daily Page values and audit remaining queries | Round-trip large histories, reject stale exports and prove owner isolation |
| 7 | Stable record identities, retry safety, lifecycle and trusted-device draft reconciliation | Interrupted saves, account switch and conflict tests preserve records |
| 8 | Capture and Top 3, timeline, recurrence and rollover, linked goals and workout logs, optional Page templates | Confirm a plan, move it, undo it, complete it and reload without duplicates |
| 9 | Today cards, responsive layout editor and cross-view progress | Save and cancel on phone and desktop, verify shared totals and independent layouts |
| 10 | Accessibility, motion, offline recovery, performance and visual review | Touch and keyboard parity, reduced motion, reconnect and device coverage |
| 11 | Review the same release candidate through CI, recovery rehearsal and owner approval | Verify deployment identity, smoke tests and fallback before acceptance |

Deliver one tested journey at a time. Reuse the same fixture from capture through recovery. Keep Phase 4 parked. Phase 12 retains instructional experiences. Phase 14 retains installability and advanced sync.

## Product north star

ClarityOS combines the organization of flexible Pages, Nodes and typed fields with operational Tools for daily planning, routines, focus, career/learning, goals, exercise, wellness and personal care. Every area is optional and user-defined; templates are helpful starting points, not required categories. The default experience makes today's commitments and next action easy to see; deeper configuration stays in Pages and Settings. Guidance includes useful visuals, original or licensed instructional animations for exercises and routines, encouraging feedback and meaningful progress; no guilt-based mechanics or dark patterns.

Product requirements: `prd.md`, `PRODUCT_DIRECTION.md`; architecture: `architecture.md`; UX/UI: `design.md`, `docs/UI_DESIGN_SYSTEM.md`; benchmark: `APP_BENCHMARK.md`; guided experiences: `docs/GUIDED_EXPERIENCES_SPEC.md`.

## Quality and release discipline

- **Engineering:** owner isolation, validated input, reliable persistence, recovery, bounded resource use, security, regression tests, accessible and maintainable code.
- **Product:** a coherent daily loop, meaningful jobs-to-be-done, optional configuration, accurate shared records and no duplicate workflows.
- **Experience:** intuitive mobile and desktop flows, clear loading/empty/error/retry states, purposeful motion, accessible navigation and performance.
- Preserve Phase 1 architecture contracts, data and histories; do not rebuild stable modules. React/Vite/Tailwind/Firebase remains the foundation. Adopt TypeScript incrementally at new boundaries; avoid repo-wide migration. No unapproved paid infrastructure.
- One active implementation phase at a time. Parallelize independent read-only research, review, and test design; do not have two workers edit the same file or dependent phases simultaneously. Use small scoped branches and exact-head verification. Update affected canonical docs with each implementation batch. Read `AGENTS.md` and the ownership matrix before editing.
- Label accurately: planned, implemented-unverified, verified, partial and blocked. Do not use overall completion percentages. A feature is done only when its actual entry point and acceptance criteria pass. No production deployment, production rules/indexes change, destructive migration or billing change without explicit owner authorization.

## Release sequence

| Milestone | Outcome | Required gate |
| --- | --- | --- |
| V1 / January personal beta (target Dec 31) | Verified minimum personal daily loop using existing functionality: authenticated entry, optional Pages, daily tasks, calendar, habit check-ins, focus and fitness tracking; no claims about unverified delivery | Scoped beta acceptance in the V1 document. No bypass of phase or production gates. |
| V1.1 / reliable foundation | Complete Phase 6 and 7; protect persistent data, schema, backup/restore, lifecycle and shared records | Owner isolation, retry-safe mutations, data recovery, bounded queries, focused tests. |
| V1.2 / integrated everyday tools | Phases 8 and 9: dependable calendar/tasks, focus, habits, goals, workouts/measurements, coherent Today and Dashboard | Verified cross-screen workflows, correct recurrence/timezone, nonduplicate progress data. |
| V1.3 / polished release candidate | Phase 10 and 11: mobile, UI and accessibility, dependency review, performance, verified deployment | Exact-candidate security, usability and release gates; explicit approval. |
| V2 / guided life experiences | Phase 12: optional career/study, schedules, wellbeing and fitness templates; evidence-reviewed instructional animations/media; reflection and intentional personalization | Tested guided workflows, licensed media, safe instructions, accessible reduced-motion fallback. |
| V4 / advanced ownership and extensibility | Phase 14: PWA and advanced sync improvements, export/import interoperability, bounded integrations | Evidence of user demand and compatibility; no expansion into multi-user sharing or paid services without a separate decision. |

V3 and Phase 13 are retired identifiers. Phase 14 follows Phase 12 directly. Keep the existing numbering for traceability.

Milestone numbering is product planning, not a change to `package.json` or tags. Only the first date is a target; later dates depend on test evidence and capacity. No roadmap item creates a release or authorizes implementation outside its phase.

## Accepted phases 0–3

0 product definition/audit; 1 engineering contracts; 2 UX/information architecture (PR #94); 3 UI/design system (PR #95, correction #96). Accepted and merged; reopen frozen files only for reproduced defects or approved contract changes with regression coverage.

## Phase 4 — frontend foundation (PARKED)

Not complete, not a prerequisite. PR #97 failed historical browser acceptance (13 passed, 20 failed). PR #99 passed branch-specific CI #51770012365, but was not merged; its base is stale. Do not merge or continue either without owner reopening. Redistribute unfinished scope: authentication into Phase 5, persistence into 6, lifecycle/dirty drafts into 7, features into 8, Dashboard into 9, remaining shell/preference/accessibility into 10. Only repair an earlier reproduced blocker or security/data-loss defect narrowly.

## Phase 5 — authentication and user identity (COMPLETE)

PR #98 exact application head `6c81a6d5ea135334f05d665eeac769925dab7028` passed CI #51607950411. Final branch head `3212463b770d5686d77b46efe6a9f3eb701fd5a0` passed #51609053949. Sign-in/out, signup, remembered/expired sessions, UID switching, recovery, retry-safe onboarding and password recovery verified; 30 browser tests passed. Preserve the existing UID-bound behavior and first-release single-owner model.

## Phase 6 — database/backend (ENGINEERING GATE PASSED)

Draft PR #101 head `12099f4` passed [CI 52998154767](https://github.com/mdanasaaq-design/FocusOS/actions/runs/52998154767). The engineering gate covers the contracts below. Release approval and later phases remain separate.

Preflight first: reconcile candidate documentation, inventory callers, query/index/legacy adapter contracts, reproduce failures on emulators and map tests. AUD-061 resolved. Keep clearly labeled best-effort non-atomic export at no added cost; do not change its guarantee or introduce billing/PITR without explicit decision. Then:
- Validate every restore record's Firestore document-size limit (AUD-056), preserve Timestamp semantics and versioned backwards compatibility (AUD-064), acceptance of export consistency (AUD-061).
- Bound Timetable activation/completion/listener reads and writes (AUD-065/066), Dashboard legacy reads (AUD-072), and Page daily values growth (AUD-082); use cursor/date bounds where semantics allow, no silent truncation.
- Reconcile indexes, authorization, validated fields, migration compatibility, recovery and all existing backup manifest families. No loss or silent rewrite of existing data.
**Exit:** owner-only rules, safe input and migration/backup/restore behavior, bounded queries and focused unit/emulator/browser regressions pass; no known release-blocking data-loss issue.

## Phase 7 — core platform and integrity (ENGINEERING GATE PASSED · 3948e23)

- Restore only descendants affected by the same Page trash action (AUD-043); resumable subtree deletion (AUD-104).
- Retry-safe, stable IDs for Node/Page/goal/activity/custom capability, atomic or explicitly best-effort history (AUD-031/046/055).
- Preserve universal Node archive/restore and Study/Work legacy migration (D-019/AUD-036/038).
- Validate typed fields, preserve dirty drafts, explicit conflict handling and tool/global/view settings readiness (AUD-047/059/067/069/070/080/081/089/090/094/108).
**Exit:** hierarchy, records, associations, data history and settings survive recovery, failed writes, retries and navigation; no duplicate or orphan records.

## Phase 8 — core product workflows (ACTIVE)

Deliver vertical slices in dependency order: Calendar/events/tasks, recurrence and date/time semantics (AUD-030/084/086, D-023); Tasks deadlines/priorities/estimates/Repeat (AUD-034); timer/focus persistence with deadline timestamps, long breaks and validated durations (AUD-035/039/096/099); habits and exact streak/check-in history (AUD-062/063); goals and measurable progress; workouts and measurements; Study/Work legacy compatibility. Timetables remain a compatibility surface under D-018 pending explicit UX decision. Distinguish stored reminder time from verified notification delivery. Use accessible and consistent views; no mandatory specialist categories.
**Exit:** retained workflows pass domain, persistence, failure/retry and browser acceptance using common records.

## Phase 9 — Dashboard and integration (QUEUED)

Today-oriented Dashboard within existing fixed area, not a second builder. Display current schedule, focus, priorities, habits, goal progress and accurate links to relevant Pages; optional widget configuration in Settings. Canonical deadline identity across Calendar/Dashboard, deduplicated calculations, failed versus empty reads and bounded activity inputs (AUD-024/044/050 and Phase 6 query contracts). 
**Exit:** accurate metrics, persisted configuration, valid links, no duplicate views/records and successful mobile and desktop daily flow.

## Phase 10 — presentation, accessibility, performance and hardening (QUEUED)

Remaining Phase 4 shell/navigation/preference, responsive and accessibility work (AUD-074/076/032/048/030/051/054/073/083/085/087/008/033/075). Respect D-023 primary Gregorian, optional secondary Hijri; align owner-scope prefs, clear failure states, keyboard focus, screen-reader names, reduced motion, text alternative charts. Recheck npm vulnerabilities, reachability and mitigation, lint, bundle and performance, CI permissions and runtime alignment (AUD-013/041/078/110). Maintain real device and isolated browser acceptance.
**Exit:** exact-candidate unit/integration/emulator/browser checks green; no unresolved critical security, integrity or accessibility issue in supported flow; known lesser gaps explicitly dispositioned.

## Phase 11 — production release (QUEUED)

Fix effective Vite production configuration precedence and reject test/emulator flags (AUD-060), explicitly pin Firebase project (AUD-079), verify Hosting security headers and smoke and runtime alignment (AUD-057/101/103). Confirm exact deployment provenance, rules/indexes, backup/recovery and rollback. Obtain explicit owner approval for hosting and separately any rules/indexes operations. **Exit:** production smoke and approved non-destructive authenticated verification pass, source/target/rollback recorded, owner signs off.

## Phase 12 — guided experiences and engaged daily life (PLANNED AFTER CORE)

Implement opt-in, editable template experiences using reusable tools for career, learning, time management, fitness, yoga, sleep, personal care/skincare, personal goals and other user-defined areas. Add a guided activity/exercise library and clear instruction/animation UX with original or licensed content, transparent provenance, text alternatives, play/pause and reduced-motion support. Verified instructional content is required; no unreviewed medical or exercise prescriptions, no coercive engagement. Introduce weekly reflection and positive progress feedback as views on actual records, not duplicate databases. See `docs/GUIDED_EXPERIENCES_SPEC.md`.
**Exit:** each opted-in guide is independently useful, entries persist, its media and accessible fallback function on supported mobile/desktop devices, no data is silently sent or rewritten, tests pass.

## Phase 14 — ownership, mobility and long-term improvement (PLANNED)

Explore installable PWA, advanced sync beyond V1 trusted-device recovery, portable exports, read-only calendar/approved integrations and richer relationships only when justified by real use. No native rewrite, multi-user sharing, background push, unverified clinical feature or paid service until a separately approved decision and test plan. Keep user control and an accessible, fully functional base when optional features are off.

## Current facts and decisions

Main baseline `c902d0c7ccc6bd89410f7fdfddca53ab865f8923` verified by CI #51945479421 on Dec 26; production smoke #51945479376 passed within its narrow scope. Prior docs candidate PR #100 head `953beed1ef42f4c709f597613221a9fef180ef07` passed #51949278284 before this documentation update. See `CURRENT_VERIFICATION.md` for precise evidence, `docs/DECISIONS.md` for approved constraints D-001 onward, `tasks.md` for active work, and `PROJECT_STATUS.md` for next actions. Do not use older phase percentages or historical checklists as execution authority.

## Professional design requirement and ownership

The final ClarityOS product uses the detailed `docs/UI_DESIGN_SYSTEM.md` and screen composition in `design.md`: exact semantic palette, type hierarchy, shared buttons and components, complete states, human-designed information hierarchy and purposeful motion. `docs/GUIDED_EXPERIENCES_SPEC.md` covers teaching animations and content review. Keep the existing visual identity and reusable implementation rather than replace the stack or add a generic AI-style dashboard. Implement only in the phase owning each surface; Phase 10 reviews cross-surface adoption. The New Year personal beta remains deliberately scoped to verified core workflows with critical usability fixes; the full design target does not expand its release gate.
