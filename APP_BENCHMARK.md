# FocusOS — Product and Engineering Benchmark

**Research refresh:** 2026-12-30. **Role:** public evidence and design hypotheses, not an execution plan. `PRODUCT_DIRECTION.md`, `prd.md`, the master roadmap and V1 release definition are authoritative. Earlier research below is archived for traceability.

## Direct comparable personal operating systems

These are public documentation or repository claims, not independent benchmark measurements. FocusOS main at c902d0c comprises the existing Page/Node/Tool/record model and React/Firebase stack. The all-in-one concept alone is not unique.

| Comparable project | Documented pattern | FocusOS interpretation |
| --- | --- | --- |
| [lifeOS](https://github.com/eklavyagoyal/lifeos) ([architecture](https://github.com/eklavyagoyal/lifeos/blob/main/docs/architecture.md)) | Today, quick/deep modes, inbox, goals/habits/journal/health/finance, weekly reviews, local SQLite service layer | One daily loop plus deeper configuration; learn from record-centric service boundaries without replacing managed Firebase sync. |
| [Karim's Life OS](https://github.com/karim-coder/life-os) | Quick capture, schedule, timer, journals, connections, optional AI classification, portable export | Reduce capture friction; preview and undo changes; optional areas, not predefined domains. |
| [Daymark Organiser](https://github.com/99ms/Daymark-organiser) | React/Vite/TypeScript local-first planner, timeline, habits/routines, shared timers, goal history | Stable timer and scheduled blocks; incremental typing and record histories. |
| [SaLapus Planner](https://github.com/SaLapus/planner) | Single-owner schedule/tasks/goals/habits/reviews, auditable MCP actions and undo | Shared validated human/AI commands and transparent mutation log. |
| [Lumen](https://github.com/imSaDy/Personal-Dashboard) | Focused Today, visual planner, timestamp timer, time allocation and habit stability | A day flow that answers what to do next; track planned versus actual. |
| [Lifora](https://github.com/TemaDeveloper/personal_planner) | Many life areas, custom sections, AI template generation | Opt-in structured templates, never arbitrary generated executable content. |

## Established and specialist references

| Product | Pattern to learn | FocusOS fit |
| --- | --- | --- |
| [Notion](https://www.notion.com/help/relations-and-rollups), [Anytype](https://developers.anytype.io/docs/guides/get-started/objects/), [Obsidian](https://obsidian.md/help/Bases), [Tana](https://outliner.tana.inc/learn/features/supertags) | Flexible records, typed properties/templates, different views, portable content | Distinct Page/Node/Tool/record identity, shared records, configuration separate from data; simple starting experiences. |
| [Todoist](https://www.todoist.com/help/todoist/features/introduction-to-recurring-dates-YUYVJJAV), [TickTick](https://ticktick.com/features) | Fast capture, recurring tasks, priorities, calendars, reminders/focus | Reliable task recurrence and validated deadline/cadence; honest notification semantics. |
| [Amazing Marvin](https://amazingmarvin.com/features/), [Lunatask](https://lunatask.app/) | Opt-in strategies, privacy, routines, journaling and forgiving workflows | Progressively disclose features; non-punitive habits and private data. |
| [Sunsama](https://help.sunsama.com/docs/usage-guides/daily-planning/), [Structured](https://structured.app/), [Reclaim](https://help.reclaim.ai/en/articles/15280604-reclaim-2-0-faq), [Motion](https://www.usemotion.com/features/ai-task-manager) | Visual day planning, realistic workload, controlled scheduling, AI suggestions | Today's capacity, conflicts, defer/replan, explicit preview and correction. |
| [Hevy](https://www.hevyapp.com/features/), [Habitica](https://habitica.com/static/features), [Anki](https://docs.ankiweb.net/manual/deck-options?highlight=FSRS) | Efficient workout logging, positive feedback and spaced review | Purposeful guided fitness/learning, optional motivation, progress from actual records. |
| [Super Productivity](https://github.com/super-productivity/super-productivity), [Loop](https://github.com/iSoron/uhabits), [AppFlowy](https://github.com/AppFlowy-IO/AppFlowy), [Open WebUI](https://docs.openwebui.com/features/tools/) | Work/focus/time integration, flexible habits/recovery, extensibility and provider tools | Useful specialist workflows, ownership, provider adapter and constrained command interface. |

Research included 25 products/public projects and peer-reviewed or authoritative technical sources. Read public documentation and repository READMEs/architecture; did not independently test their live flows.

## Scientific and engineering evidence with product implications

- [Li, Dey, Forlizzi (CHI 2010)](https://www.ianli.com/publications/2010-ianli-chi-stage-based-model.pdf): personal informatics is more useful when preparation, recording, integration, reflection and action are connected. Implement a coherent daily loop.
- [Epstein et al. (2015)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12435389/): people stop/resume tracking in everyday life; allow recovery without losing history or guilt.
- [Lally et al. (2010)](https://onlinelibrary.wiley.com/doi/10.1002/ejsp.674): habit formation varies considerably; do not promise 21-day automaticity. [Gollwitzer & Sheeran (2006)](https://www.sciencedirect.com/science/article/abs/pii/S0065260106380021): specific implementation intentions support follow-through; optional cues and fallback actions.
- [Harkin et al. (2016)](https://pubmed.ncbi.nlm.nih.gov/26479070/), [Locke & Latham (2002)](https://pubmed.ncbi.nlm.nih.gov/12237980/): monitoring meaningful progress and specific goals can help; use real records and clear review.
- [Mark et al. (CHI 2008)](https://www.ics.uci.edu/~gmark/chi08-mark.pdf): interruptions can increase stress; preserve focus and avoid excessive alerts.
- [Dunlosky et al. (2013)](https://journals.sagepub.com/stoken/rbtfl/Z10jaVH/60XQM/full): retrieval practice and distributed practice are useful learning techniques; optional learning workflow supports sessions and review, not just hours logged.
- [Amershi et al. (CHI 2019)](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/): clear capabilities, correction and human control; Awwab previews changes and handles failure honestly.
- [Local-first software (2019)](https://www.inkandswitch.com/essay/local-first/), [Firestore offline](https://firebase.google.com/docs/firestore/manage-data/enable-offline) and [pricing](https://firebase.google.com/docs/firestore/pricing): ownership, portable export, trusted-device cache and bounded subscriptions; do not claim local-first merely by enabling cache.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [OWASP ASVS](https://asvs.owasp.org/), [Playwright best practices](https://playwright.dev/docs/best-practices): accessibility, validated authorization and real user-visible test acceptance.
- [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) and [privacy](https://developers.cloudflare.com/workers-ai/platform/data-usage/), [WebLLM](https://webllm.mlc.ai/docs/), [Gemini API terms](https://ai.google.dev/gemini-api/terms): free remote inference is capped; local inference depends on hardware; unpaid Gemini terms restrict personal/sensitive input. No external provider is activated.

## Research synthesis and product decision

The opportunity is to make a complete plan → act → track → reflect loop with customizable Pages and optional guided experiences; meaningful motion teaches activities and supports progress, not decoration; Awwab stays user-controlled and the non-AI app remains functional. Competitive differentiation and improved outcomes are hypotheses to validate with actual users, not proven just by shipping more features. The current Phase 6 reliability backlog and December 31 V1 gate are more urgent than full specialist parity. The master roadmap sequences future scope. This benchmark authorizes neither copying third-party code/assets nor changing billing or deployment.

---

## Historical specialist benchmark (2026-10-02; non-authoritative)

> **Historical benchmark.** This document is retained as research context, not as the current product scope or feature roadmap. PRODUCT_DIRECTION.md and prd.md are authoritative; reconcile any older recommendations during Phase 0 before implementation.

---

# FocusOS — Specialist App Benchmark

**Date:** 2026-10-02  
**Purpose:** Extract reusable product patterns from specialist apps without turning FocusOS into a collection of fixed modules.

## Sources reviewed

- Pomodoro comparisons covering Focus To-Do, Forest, Pomofocus, TickTick, Toggl and similar tools. The recurring differentiators are task association, configurable intervals, distraction resistance, session statistics, and time tracking. 
- Habit-tracker comparisons covering Habitica, Streaks, Loop, Habitify, Productive, HabitKit and others. Common patterns include flexible cadence, streak/adherence history, visual progress, routines, and different approaches to missed days.
- Toggl's current feature documentation. It combines timers, manual time entries, Pomodoro, calendar-linked entries, estimates vs actuals, targets, reports, and multiple work views.
- Current 2026 fitness-tracker research emphasizing activity modes, GPS where relevant, sleep/wellness metrics, recovery/readiness concepts, and long-term trend data.

## What FocusOS should take

| Specialist area | Useful pattern | FocusOS interpretation |
|---|---|---|
| Pomodoro / focus | Session timer + task association + history | **Focus Sessions capability** |
| Time tracking | Timer + manual entries + reports + targets | **Time Tracking capability** |
| Tasks | Priorities + recurrence + subtasks + estimates | **Tasks capability** |
| Habits | Cadence + adherence + streak + trends | **Habits capability** |
| Routines | Ordered steps + timing + repeat rules | **Routines capability** |
| Goals | Target + period + milestones + progress | **Goals/Metrics capability** |
| Fitness | Workout structure + measurements + history | **Workout + Measurements capabilities** |
| Analytics | Cross-filtered history + trends | **Analytics capability** |

## Design decision

FocusOS will **not** copy these apps as separate products. Their useful primitives become composable capabilities attached to user-created Pages.

Examples:

- **Study Page:** Tasks + Focus Sessions + Time Tracking + Goals.
- **Fitness Page:** Workouts + Measurements + Goals + Analytics.
- **Islamic practice Page:** Habits + Routines + Calendar/Reminders + Notes.
- **Project Page:** Tasks + Time Tracking + Deadlines + Notes + Files.

The Page decides the context; capabilities provide the behavior; Dashboard and Calendar provide cross-cutting presentation.

## Product gaps revealed in the current FocusOS build

1. Pomodoro now supports Universal Node linking, but the standalone specialist surface and Page-bound Focus runtime still need product-level consolidation.
2. Habits and Exercise remain useful specialist surfaces while their Page-bound capability runtimes are consolidated and verified.
3. The generic Page capability runtime now contains real capability implementations, but every binding/configuration path still requires end-to-end functional verification.
4. Current Tasks and Timetables are useful feature implementations but still behave as legacy top-level modules.
5. FocusOS needs shared activity/history contracts before advanced analytics can be reliable.

## Priority sequence

1. Capability contracts and shared activity/history model.
2. Focus Sessions + Tasks integration.
3. Habits/Routines + Goals/Metrics.
4. Workout + Measurements.
5. Time Tracking + Analytics.
6. Migrate/retire legacy specialist routes only after verified replacements.

This keeps the product architecture stable while absorbing the strongest patterns from specialist apps.
