# ClarityOS — Current Project Status

## Phase 8 workouts

Workouts now include single-exercise routines, Calendar scheduling as an untimed task, editable log defaults and trained-area summaries. Logging exercise and completing the planned task are independent.

## Phase 8 goals

Weekly and monthly steps use task records. The Goals view aggregates them and manual entries for the selected period. Dashboard integration remains Phase 9.

## Phase 8 timers

Focus has configurable cycles and long rests. Timer and countdowns use tab-scoped recovery. Closing the tab can lose an active session. Compatibility Pomodoro uses its original collection. New saves with an existing ID leave history intact.

## Phase 8 · active

Calendar supports local sentence preview, confirmed shared tasks and per-day Top 3. Day and Week views preview time changes, block named conflicts, suggest gaps and offer undo for the last move while the day stays open. Carry unfinished tasks individually. Real-device touch and cross-client conflicts remain verification risks.

The latest verified GitHub revision is [26ed08d](https://github.com/mdanasaaq-design/FocusOS/actions/runs/53282539806). Later changes require their own CI. Current work stays on draft PR #101. Phase 4 is parked. No deployment, merge, live migration or billing change is authorized.

- Page archive and Trash use separate operation IDs. Child-first recovery keeps earlier actions intact. Local tests cover interrupted batches and independent descendants.
- Page information and history save together. Page Builder and Settings retain dirty drafts and compare revisions. Tool controls wait for the signed-in owner's confirmed defaults.
- Node archive checks authoritative parent links. Page item details and Study expose recovery. Study creates core Nodes. Explicit migration after backup retains IDs, values and history. Connected trees over 400 items require review.
- Page, Node and custom entries share typed controls. An optional checkbox preserves false. A required checkbox must be checked. File references are read-only.
- Task details and Page links have separate revisions. Editing one leaves the other intact. A stale save keeps the draft and offers cancel to reveal the current record.
- Mounted creates reuse IDs for Page, Node, capability, goal, progress, time and custom records. Dated Node conflicts retain drafts. History commits with Node mutations.

- New-task drafts can be stored on an opted-in private browser. Retry is explicit and owner-scoped. Cold offline Today and richer sync remain unverified.

**Next** — editable daily capture, Top 3, timeline and recurrence on shared records. See [verification evidence](CURRENT_VERIFICATION.md).

## Earlier engineering evidence

The Phase 6 engineering candidate [12099f4](https://github.com/mdanasaaq-design/FocusOS/commit/12099f4944854bfe3d47e77661b9fb5a1755dfe5) passed verify and e2e in [GitHub Actions run 52998154767](https://github.com/mdanasaaq-design/FocusOS/actions/runs/52998154767). The local pre-sync commit acac559 has the identical Git tree. Draft PR #101 remains open. No production acceptance is implied.

AUD-043 and AUD-104 reproduced six failures in scripts/test-pageLifecycle-data.mjs. Local regression coverage now includes restoring a prior archive and preserving an earlier Trash date, legacy timestamp matching, a blocked child restore and retry after a failed second batch in a 402-Page chain.

## Phase 6 query and import review

Calendar reads visible dates and recurring anchors. Full history views use paged listeners. Legacy imports link a single shared record for each source. Required Page, Node and custom fields use one emptiness rule. Continue browser checks and review the complete candidate before accepting the phase. See docs/DATABASE_SCHEMA.md for the current query inventory and cost limits.

## Phase 6 engineering handoff

New dated Page writes use independent records. Embedded dates are retained for reads and current form saves still use fieldValues. Version 5 includes Page day history. The older hosted client needs a compatible reader to open v5 files. No live migration has run. Timetable activation now requires a server read and deletion clears the matching active pointer transactionally. The engineering review passed on 12099f4.

**[Expanded V1](prd.md#expanded-v1-planner)** — The owner reported a Hosting release at 5004f54 with matching release metadata and HTTP 200. The expanded planner is planned. Phase 6 backup pagination is implemented locally. Calendar still uses a month grid and Dashboard passes editable={false}. Next review daily Page growth and remaining recovery gates.

**Last reconciled:** 2026-12-30  
**Repository:** `mdanasaaq-design/FocusOS`  
**Default branch:** `main`  
**Main source baseline at start of pre-implementation audit:** `c902d0c7ccc6bd89410f7fdfddca53ab865f8923`  
**Current phase:** Phase 8 — core product workflows
**Phase 4:** Parked by explicit product-owner direction; not complete and not a dependency gate.  
**Cloud checkout:** Started clean at PR #100 merge `7b074a1` on `work/v1-phase6`. The owner's Windows tree is separate.

## December 31 Phase 6 preflight

V1 work requested. PR #100 merged. AUD-061 resolved under delegated authority. Best-effort export is selected. Local regression tests reproduced oversized preview acceptance and Timestamp loss. Both now pass with the v4 codec. See CURRENT_VERIFICATION.md for baseline and query probes. Phase 6 remains open. Keep Phase 4 parked. No production operations authorized.

## Historical December 30 planning transition

- Product owner approved a comprehensive life OS direction with optional guided experiences and instructional media on top of the current stack. The authoritative roadmap now covers V1, V2 and V4; `docs/RELEASE_V1_2026-12-31.md` defines the deadline-bound personal beta and go/no-go. This is a documentation change, not a new code phase acceptance or release.
- Main source remains `c902d0c7ccc6bd89410f7fdfddca53ab865f8923`. Prior PR #100 documentation head `953beed1ef42f4c709f597613221a9fef180ef07` passed CI #51949278284 before this revision. PR #100 is the documentation review branch, not merged main until a confirmed merge. New exact-head CI evidence for this revision must be checked separately.
- Next: approve documentation and the specific AUD-061 backup consistency guarantee; finish Phase 6 source/caller/test preflight before code. Phase 4 remains parked. No production configuration, rules, data or billing changes. Version one is not completed just because the plan exists.

## Verified completed work

- **Phase 0 — Product definition and repository audit:** exit gate accepted 2026-12-21.
- **Phase 1 — Architecture and engineering contracts:** complete and merged.
- **Phase 2 — UX and information architecture:** complete; PR #94 merged.
- **Phase 3 — UI and design system:** complete; PR #95 merged, PR #96 correction merged.
- **Phase 5 — Authentication and user identity:** complete; exact PR head `6c81a6d5ea135334f05d665eeac769925dab7028`, CI #51607950411 passed verification, five Firestore emulator suites and authenticated Playwright (30/30).

The existing React/Vite/Firebase application, Page/Node model, Tool Registry, Firestore owner-scoped rules, backup/restore and product modules are the baseline. Preserve and complete them; do not rebuild.

Current-main source inspection reconfirmed existing AUD-086: both Profile Setup and SystemPreferences allow Hijri as a primary calendar while Calendar still renders Gregorian month boundaries. This is assigned to Phase 8 under D-023; it does not change the Phase 5 Auth acceptance evidence. AUD-111 was withdrawn as a duplicate of AUD-086.

## Active execution

**Phase 8 — core product workflows is active.** The V1 target must not bypass that prerequisite for new implementation; validate the existing baseline in an isolated personal preview and release only when its stated gates are met. It has not yet been started on the current mainline. The initial source reconnaissance has identified concrete risks; the full caller inventory, test mapping and failure-reproduction preflight remains the next task. Do not edit application code until that preflight and the documentation/blueprint gate are accepted.

Phase 6 scope:
- Reconcile Firestore schema, indexes, repositories, legacy gateway callers and owner-scoped rules.
- Verify unauthenticated and cross-owner denial without weakening rules.
- Define compatibility adapters before changing legacy data access.
- Verify backup manifest, export, additive restore, failure/retry and data-type fidelity.
- Address AUD-056, AUD-061, AUD-064, AUD-066, AUD-072 and AUD-082 with focused acceptance tests.
- Preserve production data and existing backup compatibility.

## Parked and unmerged work

- **PR #99** (`phase/4-frontend-application-foundation-v2`) remains open and unmerged. Its latest inspected head is `b2dde9fba5bfeeee2922b70a14057d31cc69d989`; verify and E2E jobs passed on that exact head (CI #51770012365). The branch is 37 commits ahead and 2 commits behind current main, and the PR base SHA is stale. This is evidence for a separate Phase 4 candidate only. Per product-owner direction, do not merge, continue, or make Phase 4 a dependency.
- **PR #97** is an older Phase 4 candidate and remains open/unmerged; do not merge.
- **PR #91, #88, #51 and #21** are older open, unmerged work. They are not approved execution branches. Inspect and reconcile any useful content against current main before considering them; do not merge them wholesale.
- No open GitHub issues were returned by the current repository query.

## Pre-implementation readiness

- Product vision, scope boundaries and first-release decisions are documented in `prd.md`, `PRODUCT_DIRECTION.md` and `docs/DECISIONS.md`.
- Architecture contracts are documented in `architecture.md`; UX and interaction requirements in `design.md`; routes and user flows in `docs/FOCUSOS_SITE_MAP.md`.
- The product/architecture blueprint and accepted stack record are maintained in `docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md` and `TECH_STACK.md`.
- The concrete Firestore inventory and lifecycle/query/backup contracts are in `docs/DATABASE_SCHEMA.md`; deployment constraints and blockers are in `DEPLOYMENT.md`.
- The active dependency order is `docs/MASTER_DEVELOPMENT_ROADMAP.md`; file ownership is `docs/FILE_OWNERSHIP_MATRIX.md`; audit findings are `docs/CONTINUOUS_PRODUCT_AUDIT.md`.
- Pre-implementation documentation reconciliation is in progress on a docs-only branch. No application source, dependency, Firestore rule, production data or deployment changes are included.

## Phase 6 source reconnaissance — initial findings only; full preflight remains outstanding

Initial current-main source inspection confirms these Phase 6 risks; this is not yet a complete caller/test audit:
- `src/lib/data.js` retains legacy collection gateways. `subscribeCollection`, `subscribeHabitLogs` and `subscribeTimetableCompletions` do not impose query bounds.
- `src/pages/Dashboard.jsx` subscribes to complete legacy deadlines, reminders, timetables, Pomodoro sessions, exercise logs, Habit logs and Timetable completion history; its current widgets primarily use upcoming/current-day/active records. `src/pages/Timetables.jsx` also reads the entire completion collection while displaying today's completion state.
- `src/data/exportManifest.js` lists 21 collection families and three singleton documents; `src/data/export.js` additionally exports Node `values` and `activity` subcollections.
- `src/data/restore.js` performs additive, transaction-chunked restore and skips existing documents, but its 6 MiB chunk guard is not a per-document Firestore 1 MiB preflight (AUD-056).
- Export reads each collection/document and each Node subcollection independently; no consistent cross-collection snapshot is guaranteed (AUD-061).
- JSON backup serialization does not rehydrate Firestore Timestamp values before restore writes (AUD-064).
- Timetable completion subscriptions are unbounded (AUD-066); Dashboard legacy reads are unbounded (AUD-072).
- `src/data/pages.js:setPageValues()` stores date-keyed daily values in a map on the Page document, allowing unbounded document growth (AUD-082).
- `firestore.rules` enforces owner UID path isolation; schema validation remains application-layer responsibility. `firestore.indexes.json` currently contains one Activity composite index and requires query/index reconciliation as Phase 6 callers are bounded.
- The existing emulator/unit tests cover owner-only rules, additive backup/restore and manifest inventory, but the six findings above still require focused regression tests. No claim of Phase 6 acceptance is made.

### Phase 6 caller and test mapping

- `subscribeCollection` is consumed by Dashboard (deadlines/reminders/timetables/exercise logs), Calendar (reminders), Tasks, Exercise and Timetables. Its current implementation builds an unbounded collection query, optionally ordered by a field.
- `subscribeHabitLogs` is consumed by Dashboard and Habits and downloads all date documents; `subscribeTimetableCompletions` is consumed by Dashboard and Timetables and downloads all completion dates.
- `subscribePomodoroSessions` is a full-collection listener consumed by Dashboard and the legacy Pomodoro screen. `subscribeWeightLogs` is also unbounded and consumed by Exercise; `subscribePrayerLogs` exists but no active caller was found in the inspected route components. `subscribeConfig` is used by Dashboard, Calendar, Settings, SystemPreferences and PreferenceRuntime; profile subscriptions are used by App/Gate, Dashboard, Exercise and Settings.
- Backup export/restore and legacy migration are exposed through SettingsHub; legacy count/import helpers are also called by PageCapabilityRuntime. `setPageValues` is called by the Page runtime in UserPage.
- Standard `npm test` includes the manifest contract and pure backup/restore checks. CI separately runs Firestore owner rules, emulator backup/restore, Node path repair, Page lifecycle and shared-record emulator regressions, then authenticated Playwright. Existing coverage does not yet establish per-document size preflight, concurrent snapshot consistency, Timestamp revival, bounded Dashboard/Timetable reads or long Page daily-value history.
- Remaining pre-implementation work: map every query and caller to a bounded contract; confirm required composite indexes; design backward-compatible migration for Page daily values; specify backup version compatibility for Timestamp encoding; add failure-injection and emulator test cases before changing repositories. **AUD-061 requires an owner decision** on best-effort/non-atomic export versus a stronger server-backed/managed snapshot design with potential billing; see `docs/DATABASE_SCHEMA.md`. Do not implement that finding until the consistency guarantee is selected.

## Verification and quality debt

- Mainline CI at the audited source baseline `c902d0c7ccc6bd89410f7fdfddca53ab865f8923` passed (run #51945479421). This is CI evidence for that exact commit, not production verification.
- Phase 5 acceptance remains evidenced by its exact PR head and CI run above; do not transfer that evidence to later commits.
- Historical Phase 5 verification recorded 12 npm audit advisories, lint warnings and a Vite chunk-size warning. Recheck current results in Phase 6/10 rather than assuming they remain unchanged.
- Production release remains blocked by tracked preflight/project-pinning/security-header and provenance work in Phase 11. No production deployment or Firestore rules deployment was performed.
- Local Windows environment and working tree have not been inspected in this transition.

## Pre-implementation protocol gate

| Protocol stage | FocusOS evidence | Status |
|---|---|---|
| Mission and quality standard | Existing product is evaluated on Engineering, Product and Experience; no greenfield rebuild. | Complete |
| Project identification | Live repository, default branch, main SHA, open PRs/issues and CI inspected. | Complete |
| Discovery | Single-owner product, user-defined Pages/Nodes, core workflows, non-goals and constraints are captured in PRD/Product Direction. | Complete |
| Research | Existing APP_BENCHMARK retained as historical product research. No new competitor or stack comparison was commissioned because no material product/vendor choice is pending. Current official Firebase documentation was researched for Firestore document/transaction limits, export consistency, query cursors and Firebase no-cost quotas; source links are recorded in TECH_STACK.md, DATABASE_SCHEMA.md and DEPLOYMENT.md. | Complete for current scope |
| Product requirements | PRD records functional/non-functional scope, first-release boundaries, acceptance criteria and measurable first-release success measures. | Complete |
| Technology selection | Existing React/Vite/Firebase stack retained; exact dependency versions, Node range, CI and operational constraints recorded in TECH_STACK.md. | Complete |
| Existing-project audit | Phase 0 audit accepted; current repository tree, modules, data boundaries, rules, indexes, CI, PRs and critical Phase 6 source paths rechecked. Local working tree remains inaccessible. | Complete for remote scope; local state blocked |
| Documentation system | Protocol's canonical document names mapped to existing FocusOS sources; database schema and deployment guides added where no focused source existed; stale instructions reconciled. | Prepared in PR #100; exact-head CI required before merge |
| Product/architecture blueprint | Page, Node, Capability, Tool, Tool View, record, ownership, layer, workflow and phase boundaries reconciled to accepted decisions. | Prepared in PR #100; exact-head CI required before merge |
| Implementation readiness | Phase 6 is next, but detailed query/caller inventory, test/failure plan and acceptance design must be completed; AUD-061 backup consistency needs owner approval. | Not yet passed |

**Implementation remains gated.** Do not begin Phase 6 application changes until PR #100's exact-head CI passes and the remaining Phase 6 preflight is documented. Phase 4 remains parked.

## Execution protocol document mapping

The generic protocol's canonical document names are mapped to existing FocusOS sources to avoid competing duplicate files:

| Protocol document | FocusOS source of truth |
|---|---|
| Project overview | `README.md`, `prd.md`, `PRODUCT_DIRECTION.md` |
| Requirements | `prd.md` |
| Research | `APP_BENCHMARK.md` (historical specialist-app research; no new competitor/stack research was commissioned because no material product or stack choice is pending) |
| Technology stack | `TECH_STACK.md` |
| Architecture | `architecture.md` |
| Project blueprint | `docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md` |
| Design system | `docs/UI_DESIGN_SYSTEM.md` |
| UX specification | `design.md`, `docs/FOCUSOS_SITE_MAP.md` |
| Database schema | `docs/DATABASE_SCHEMA.md` |
| Roadmap | `docs/MASTER_DEVELOPMENT_ROADMAP.md` |
| Project status | `PROJECT_STATUS.md` |
| Current task | `tasks.md` |
| Decision log | `docs/DECISIONS.md` |
| Testing | `docs/testing.md`, `CURRENT_VERIFICATION.md` |
| Deployment | `DEPLOYMENT.md` |
| Changelog | `CHANGELOG.md` |

No separate `PROJECT_OVERVIEW.md`, `REQUIREMENTS.md`, `RESEARCH.md`, `ARCHITECTURE.md`, `PROJECT_BLUEPRINT.md`, `DESIGN_SYSTEM.md`, `UX_SPECIFICATION.md`, `ROADMAP.md`, `CURRENT_TASK.md`, `DECISION_LOG.md` or `TESTING.md` is created because the existing FocusOS documents already own those topics. The dedicated database schema and deployment guides were added because these are active Phase 6/11 operational contracts not yet collected in one focused document.

## Canonical documents

- Product requirements: `prd.md`
- Product direction: `PRODUCT_DIRECTION.md`
- Architecture: `architecture.md`
- UX/interaction: `design.md`
- Approved stack: `TECH_STACK.md`
- Firestore schema: `docs/DATABASE_SCHEMA.md`
- Deployment: `DEPLOYMENT.md`
- Product blueprint: `docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md`
- Site map: `docs/FOCUSOS_SITE_MAP.md`
- Roadmap: `docs/MASTER_DEVELOPMENT_ROADMAP.md`
- Backlog: `tasks.md`
- Status: `PROJECT_STATUS.md`
- Verification: `CURRENT_VERIFICATION.md`
- Audit: `docs/CONTINUOUS_PRODUCT_AUDIT.md`
- Ownership: `docs/FILE_OWNERSHIP_MATRIX.md`
- Decisions: `docs/DECISIONS.md`

## Documentation consolidation and next handoff (2026-12-30)

The original docs-only candidate targeted 28 Markdown documents and archived eight retired snapshots via pinned Git links. The preceding comprehensive plan commit is bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0. Review the latest PR #100 head, exact-head checks and owner acceptance before Phase 6 code changes. No application implementation or release was performed by this documentation work.

## Historical pre-deployment candidate handoff

Draft PR #101 contains the scoped database reliability batch and personal journey regressions. See CURRENT_VERIFICATION.md for exact evidence. Phase 4 remains parked. Separate V1.1 lifecycle, legacy migration and full Phase 6/7 acceptance work remains. Keep the hosted application unchanged. The current target is an isolated private preview.

The mobile navigation regression also covers keyboard focus, dismissal and a desktop round trip. Check the latest PR #101 run before using the candidate.

PR #101 also includes legacy import integrity and release tooling. Verify the latest PR job results independently of earlier commits. Live configuration, rules/index provenance, Hosting rollback, release authorization and post-deployment acceptance are outstanding.

## Historical ClarityOS release target

The owner confirmed clarity-os in the Firebase Hosting site list for focusos-7cd08. The new hostname requires a separate first-release fallback check. Preserve both previous sites. No deployment is implied.
