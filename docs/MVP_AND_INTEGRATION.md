# FocusOS — MVP Scope and Integration Contract

## Product definition

FocusOS is a configurable personal operating system. Users define their own structure and workflows; FocusOS supplies reusable tools. The MVP is not a fixed student, habit, prayer or timetable application.

## Foundation scope

The foundation must provide:
- owner authentication and protected application access;
- persistent profile and preferences;
- Dashboard, Pages, Calendar and Settings system areas;
- user-defined recursive Page workspaces;
- a separate recursive Node hierarchy;
- controlled tool/capability definitions;
- standalone tools and Page-embedded views where supported;
- shared underlying records rather than accidental copies;
- owner-scoped Firestore persistence and safe lifecycle operations;
- regional preferences, accessibility and responsive interaction;
- testable domain rules and emulator-backed security/data verification.

The repository contains implementation for many of these areas, but completion is tracked separately in `PROJECT_STATUS.md` and `CURRENT_VERIFICATION.md`.

## System connection model

```text
User → Firebase Authentication → authenticated React application
                                  ├─ Dashboard / Pages / Calendar / Settings
                                  ├─ Page runtime → tool-view placements
                                  ├─ standalone tool launcher
                                  ├─ Node hierarchy and capabilities
                                  └─ data/application modules
                                         ↓
                                  Cloud Firestore: users/{uid}/...
                                         ↓
                                  owner-only Firestore rules
```

A tool may run standalone or inside a Page. Placement configures presentation; it must not create a duplicate record store. Global defaults and Page-specific view overrides are separate. Page hierarchy, Node hierarchy, record association and view placement are distinct relationships.

## Acceptance gates

A foundation release candidate must demonstrate:
1. sign-in, sign-out, re-login and protected-route behavior;
2. profile/preferences persistence across reloads;
3. Page create, nested hierarchy, reparent, trash, restore and safe permanent deletion;
4. Node create, nested hierarchy, reparent, path repair and value/history preservation;
5. owner-only Firestore access, including cross-user denial;
6. shared-record behavior across supported standalone and Page views;
7. no destructive implicit migrations;
8. responsive/accessibility behavior and useful loading/empty/error states;
9. reproducible lint, unit/domain tests, build and emulator/browser checks;
10. an explicit deployment/recovery decision before production release.

A route or registry entry is not proof that a gate is complete.

## Deferred scope

Awwab, public APIs, multi-user collaboration, external provider integrations and future capability families are not assumed to be part of the current MVP. Each requires a separate proposal, security review and owner approval.

## Unresolved architecture decision

`rules.md` says capabilities must remain separate from Nodes, while `memory.md` contains an older locked decision that capabilities attach to Nodes. Current PRD/architecture language allows supported Node capability references while keeping tools, records and views distinct. Do not implement a new attachment model until the owner approves a durable decision and the relevant docs are reconciled.

## Release rule

MVP completion means agreed acceptance gates are met and evidenced, not that every planned tool exists. Keep the product coherent; do not expand scope merely to increase feature count.
