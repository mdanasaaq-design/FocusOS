# FocusOS — UI/UX Design

## 1. Design Philosophy

FocusOS should feel like an adaptable operating environment rather than a collection of fixed productivity apps.

The interface must be:

- Clear
- Calm
- Configurable
- Accessible
- Consistent
- Responsive
- Respectful of user-defined structure

## 2. System Navigation

The fixed system areas are:

- Dashboard
- Pages
- Calendar
- Settings

**Tools** are discovered and launched through a separate tool-launching surface; they are not a fifth fixed system area. A tool may run independently or be added to a Page as a configured view. Both contexts must use the same underlying records.

The sidebar is configurable. It may contain fixed system entries, selected user-created Pages or Nodes where supported, capability views, and shortcuts. Creating a Page or Node does not automatically require displaying it in the sidebar; visibility must follow the relevant user configuration and product contract.

Navigation must make the current location and hierarchy clear, provide predictable back/parent navigation, and remain usable on narrow screens and with keyboard navigation. Fixed system links and user-created Page links must share a consistent row height and vertical rhythm; do not add unexplained separator padding or visual grouping that makes user Pages feel like a secondary application.

## 3. Dashboard Design

The Dashboard is a customizable canvas or grid.

Supported widget behavior should eventually include:

- Add
- Remove
- Enable or disable
- Move
- Resize
- Reorder
- Configure
- Duplicate
- Collapse
- Hide and show

The main Dashboard should prioritize reading and using information. Editing layout should be available through Settings or a clearly enabled edit mode.

## 4. Greeting Design

The greeting is configurable and supports:

- Enable or disable greeting
- Fixed greeting prefix
- Time-based greeting
- Custom greeting mode
- Display name toggle
- Morning, afternoon, evening, and night messages

Default example:

`Assalamualaikum, Good morning, Anas`

The design must allow the user to replace the Islamic prefix with another greeting or disable it.

## 5. Node Builder Design

The Node builder should guide the user through:

1. Identity
2. Structure
3. Fields
4. Capabilities
5. Capability configuration
6. Visibility
7. Dashboard/presentation
8. Save and review

The builder must support returning to earlier steps and editing an existing Node. It should not be a one-time irreversible wizard. The Node Identity editor must list both built-in and active user-created capability definitions; selected custom capabilities retain their stable `custom:<id>` references and expose their configured fields in Node detail.

## 6. Node Detail Design

A Node detail screen should present:

- Node identity
- Parent and child navigation
- Custom fields
- Attached capabilities
- Activity/history
- Relationships
- Daily progress input and calculated progress (derived parent progress averages active children)
- Visibility and configuration controls
- Archived Node recovery and restore

The design must avoid assuming that all Nodes have the same fields or capabilities. Schema editing must preserve existing dated values and activity when fields or tracking rules change; field definitions require stable IDs and unambiguous names.

## 7. Page Builder UX

The **Pages** area (`/pages`) is the Page Builder (formerly called Workspace), not a generic folder manager. The primary action is **Create page**. Users can create root Pages or child Pages to form any hierarchy they want.

A new Page is intentionally empty. The user chooses its data fields, capabilities, child-content support, sidebar visibility and future presentation. The runtime must not render sections that were not configured. The Create Page form should offer an optional, collapsed-by-default feature checklist before saving. Each option must briefly explain what it enables; selecting none creates a blank Page. Users can revise these choices later in the Page Builder.

For each Page, the builder must make these controls understandable:

- Name, icon, color, description
- Parent Page
- Data fields
- Capabilities
- Capability configuration
- Show in left sidebar
- Sidebar order
- Allow dashboard presentation
- Dashboard order
- Collapsed-by-default behavior

A Page is only shown in the left sidebar when the user enables its navigation visibility. This keeps the sidebar user-defined instead of mirroring the entire hierarchy automatically.

**Current implementation notes reconciled 2026-12-13 against source baseline e6acb1d. No UI/browser checks were run during this documentation-only update; see CURRENT_VERIFICATION.md for the exact verification baseline.**

- Pages are created and configured in the Pages area (`src/pages/Pages.jsx`), the canonical Page Builder: root/child Page creation, identity, Page custom fields, capabilities and their configuration, tool-view placements, child-content support, primary navigation, Dashboard pinning, independent sidebar/Dashboard ordering, and collapsed-by-default sidebar branches.
- The Page runtime (`src/pages/UserPage.jsx`) renders only configured fields, capabilities and tool views. Page field values persist on the Page document; Nodes created from a Page carry a Page association but remain separate Node records.
- `/settings/configuration` (`src/pages/Settings.jsx`) still contains overlapping Page configuration controls. Treat Pages as the canonical Page Builder; avoid adding further duplicate Page-builder behavior to Settings while parity and consolidation are assessed. Node identity, hierarchy and schema editing belong in Node Detail/Node surfaces, not a Settings-level Node Builder.
- **Resolved 2026-12-03:** new Pages default to `showInNavigation: false` and `showOnDashboard: false`. Users explicitly opt into sidebar or Dashboard visibility. Existing saved Page configuration is unchanged; regression coverage is in `scripts/test-pageLifecycle-data.mjs`.
- The sidebar lists Dashboard, Pages, Tools and Calendar as fixed entries, then user Pages whose navigation visibility is on and that are not archived or trashed. Page links follow saved navigation order. Settings and Sign out are in the sidebar footer. The mobile bottom bar shows Dashboard, Pages, Calendar and Settings.
- The legacy `/workspace` route only redirects to `/pages`.

## 8. Page Runtime UX

Opening a Page displays its identity, data fields, attached capabilities, child Pages, and activity/history. A **Configure** action opens the Pages area with that Page selected for editing (`/pages?edit=<pageId>`).

## 9. Settings Design

Settings should be grouped into understandable sections:

- General
- Appearance
- Language and Region
- Calendar and Time
- Accessibility
- Dashboard
- Sidebar
- Global capability definitions and Tool defaults
- Notifications (delivery scope and behavior remain subject to D-016)
- Data and Privacy
  - JSON backup export and restore preview with explicit confirmation; restore only adds missing records, skips existing documents, and reports outcomes
- Account

Settings should explain consequences before destructive actions and should preserve unsaved changes safely. Non-English language choices are currently partial: navigation/shared labels are translated, while most feature copy remains English; the selector and explanatory copy must continue to identify that limitation.

## 10. Calendar Design

Calendar views should support configurable:

- Primary and secondary calendar systems
- Date format
- Time format
- Time zone
- First day of week, using the saved user preference to order both weekday headings and the month-grid columns
- Event visibility
- Node-linked event filtering

The interface should clearly distinguish standalone events from Page- and Node-associated events. Page and Node associations are independent selectors; an event may have either, both, or neither.

## 11. Accessibility Design

Accessibility controls should include:

- Font and UI scale
- Contrast
- Theme
- Density
- Reduced motion
- Keyboard navigation
- Visible focus indicators
- Large interaction targets
- Screen-reader-friendly labels and structure
- Notification and sound controls

## 12. Interaction Standards

- Buttons must clearly communicate their action.
- Loading, success, empty, and error states must be visible.
- Destructive actions require confirmation.
- Forms must preserve input after validation errors.
- Avoid unexplained icons without accessible labels.
- Use consistent spacing, typography, and feedback patterns.
- Do not hide important functionality only behind hover interactions.

## 13. Responsive Design

The application must work on desktop and smaller screens.

Grid layouts should degrade gracefully. Controls must remain usable without precise pointer interaction. Keyboard navigation must be considered for all builder and configuration interfaces.

## 14. Node Presentation

Node hierarchy and presentation are separate. A Node may be configured to appear in navigation, appear on the Dashboard, start collapsed, and have independent navigation/dashboard ordering. Dashboard bindings may reference a specific Node and capability without changing the underlying hierarchy.


## 15. Verified responsive and accessibility slices

The authenticated browser suite checks primary work surfaces at 320px, 375px, 768px and 1280px widths for horizontal overflow. Keyboard-focus visibility and reduced-motion preference behavior are covered. Node custom-capability fields have associated input labels, and Node progress feedback is exposed as a status. These checks are useful regression gates, not a substitute for a full screen-reader, contrast and WCAG 2.2 AA review.


## 16. Product-surface ownership and UX consolidation

- Pages is the only Page creation and Page editing surface. Settings must not provide a second Page Builder.
- Settings is the global system configuration surface. Each persisted preference must have one authoritative editor and one shared preference state contract; multiple forms must not independently overwrite the same configuration document.
- Tools are discovered through the Tools launcher. A Tool View placed on a Page is a configured presentation of the same underlying records, not a second feature or duplicate data store.
- Explain the difference between enabling a Page capability and placing a Tool View. The choice must be understandable at the point of configuration.
- Onboarding must use the same product terminology and entity type as the action it performs. Do not label a Page creation action as Node creation.
- Legacy specialist routes are not primary navigation surfaces unless a later UX decision establishes a distinct purpose. Under accepted D-018, preserve compatibility routes and records until replacement and migration behavior are verified; Timetables remain non-primary.
- The desktop and mobile navigation must provide a discoverable path to Tools. The fixed system areas remain Dashboard, Pages, Calendar and Settings.
- The current language catalogue is partial. The UI must not imply complete translation until all user-facing strings for a language are translated and verified.


## 17. Approved first-release interaction rules

- Node detail offers archive/restore; it does not offer Node Trash or permanent deletion (D-015).
- Task recurrence is labelled **Repeat**. Reminder-time controls explain that they store a preferred time and do not currently deliver notifications (D-016).
- A child Page explicitly enabled for navigation remains discoverable even if its parent is hidden. Its actual hierarchy and breadcrumbs remain intact (D-017).
- Legacy specialist routes remain compatibility paths until their replacement workflows and migrations pass acceptance; they are not primary navigation (D-018).
- The language selector clearly marks non-English catalogues as partial; English is the only fully supported first-release language (D-021).
- A Page Builder must prevent duplicate same-key capability and Tool View surfaces (D-022).
- Gregorian is the first-release primary Calendar grid. Secondary Hijri dates may be shown; the UI must not imply that a Hijri primary grid exists before it is implemented and verified (D-023).


## 18. Account recovery interaction

Password recovery is a required first-release account workflow (D-024). The sign-in surface must provide a discoverable reset path, accept an email address, and display a generic confirmation that does not reveal whether the address is registered. Loading, invalid input, network failure, rate limiting and successful request states must be accessible and recoverable. Email verification is not mandatory for the initial single-owner release.
