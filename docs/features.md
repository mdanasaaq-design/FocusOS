# FocusOS — Feature Catalogue

**Status:** Source-backed inventory. A route, registry entry or design description does not prove a feature is complete. Consult `PROJECT_STATUS.md` and `CURRENT_VERIFICATION.md`.

## Core surfaces

| Feature | Purpose | Main implementation |
|---|---|---|
| Authentication | Owner sign-in, account creation and sign-out | `src/lib/auth.jsx`, `src/pages/Login.jsx` |
| Profile/onboarding | Owner profile and setup state | `src/pages/ProfileSetup.jsx`, `src/lib/data.js` |
| Dashboard | Configurable overview/widgets | `src/pages/Dashboard.jsx`, `src/modules/dashboard.js` |
| Pages | Recursive workspace hierarchy and configuration | `src/pages/Pages.jsx`, `src/data/pages.js`, `src/domain/pageTree.js` |
| Page runtime | Render configured Page content and tool views | `src/pages/UserPage.jsx`, `src/components/PageCapabilityRuntime.jsx` |
| Nodes | User-defined hierarchy, fields, tracking, capabilities and history | `src/data/nodes.js`, `src/domain/nodeTree.js`, `src/pages/NodeDetail.jsx` |
| Calendar | Calendar and reminder surfaces | `src/pages/Calendar.jsx`, `src/lib/dates.js`, `src/lib/reminders.js` |
| Settings | Preferences and system configuration | `src/pages/Settings.jsx`, `src/pages/SettingsHub.jsx` |
| Tool launcher | Discover/launch registered tools | `src/pages/ToolLauncher.jsx`, `src/tools/registry.js` |

## Specialist tools and data families

The source includes interfaces/data paths for Tasks, Habits, Timetables, Study/Work, Pomodoro/focus sessions, Exercise, reminders, deadlines and capability activity. Relevant routes include `Tasks.jsx`, `Habits.jsx`, `Timetables.jsx`, `Study.jsx`, `Pomodoro.jsx`, `Exercise.jsx` and `StandaloneTool.jsx`.

Persistence is not fully unified. Some tool definitions identify `activity` as a legacy generic record model while specialist collections/helpers remain. Read `database.md` before changing storage or claiming migration completion.

## Configuration and localization

Source includes language/locale and direction preferences, time zone/date/time/calendar preferences, Gregorian/Hijri support, greeting and clock configuration, accessibility preferences, dashboard configuration and tool settings. Translation coverage is not necessarily complete for every screen.

## Not established as shipped

Do not present these as current capabilities merely because they appear in long-term plans:
- Awwab assistant layer;
- public developer API;
- third-party OAuth/provider integrations;
- multi-user collaboration/shared workspaces;
- future finance, screen-time, goals or other capability families;
- production backup/restore guarantees;
- complete migration of all legacy specialist records into one unified schema.

## Completion standard

A feature is complete only when scoped requirements, implementation, persistence, authorization, loading/empty/error states, accessibility/responsive behavior and regression tests meet acceptance criteria. Update PRD, backlog and verification evidence accordingly.
