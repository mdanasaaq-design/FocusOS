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

Navigation must make the current location and hierarchy clear, provide predictable back/parent navigation, and remain usable on narrow screens and with keyboard navigation.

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

The builder must support returning to earlier steps and editing an existing Node. It should not be a one-time irreversible wizard.

## 6. Node Detail Design

A Node detail screen should present:

- Node identity
- Parent and child navigation
- Custom fields
- Attached capabilities
- Activity/history
- Relationships
- Visibility and configuration controls

The design must avoid assuming that all Nodes have the same fields or capabilities.

## 7. Page Builder UX

The **Pages** area (`/pages`) is the Page Builder (formerly called Workspace), not a generic folder manager. The primary action is **Create page**. Users can create root Pages or child Pages to form any hierarchy they want.

A new Page is intentionally empty. The user chooses its data fields, capabilities, child-content support, sidebar visibility and future presentation. The runtime must not render sections that were not configured.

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

**Historical implementation snapshot (source inspected at `beb203d` on 2026-11-24; not a current-source guarantee or product decision):**

- Pages are created and configured in the Pages area (`src/pages/Pages.jsx`): root and child Page creation, plus a configuration panel with a "Visibility & navigation" section (Primary navigation, Pin to Dashboard, Sidebar order).
- `/settings/configuration` (`src/pages/Settings.jsx`) also lets the user create a Page by name and edit its configuration. The earlier statement that Pages are created from Settings is therefore partly true; which surface is canonical is **an open product question for the owner**.
- **Discrepancy for owner review:** the intended behavior above says the user enables sidebar visibility, but new Pages are currently stored with navigation visibility already on (`EMPTY_PAGE_CONFIG.showInNavigation` is `true` in `src/data/pages.js`). This documentation change does not resolve it and changes neither the code nor the decision text.
- The sidebar lists Dashboard, Pages, Tools and Calendar as fixed entries, then user Pages whose navigation visibility is on and that are not archived or trashed. Settings and Sign out are in the sidebar footer. The mobile bottom bar shows Dashboard, Pages, Calendar and Settings.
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
- Capabilities
- Nodes and Builder
- Notifications
- Data and Privacy
- Account

Settings should explain consequences before destructive actions and should preserve unsaved changes safely.

## 10. Calendar Design

Calendar views should support configurable:

- Primary and secondary calendar systems
- Date format
- Time format
- Time zone
- First day of week
- Event visibility
- Node-linked event filtering

The interface should clearly distinguish standalone events from Node-linked events.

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

## 15. Design documentation and validation

This document governs intended visual and interaction contracts. `features.md` describes current surfaces; `prd.md` defines user-facing requirements; `architecture.md` defines data/domain boundaries. Do not infer a design requirement from an implementation quirk.

For each UI change, verify desktop and narrow/mobile layouts; loading, empty, validation, success and failure states; keyboard navigation, visible focus and accessible names; reduced-motion behavior where applicable; locale, direction, date/time preferences; and separation of view configuration from underlying records.

Record actual browser/E2E evidence in `CURRENT_VERIFICATION.md`, not in this design specification.
