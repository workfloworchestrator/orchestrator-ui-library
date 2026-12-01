---
"@orchestrator-ui/orchestrator-ui-components": minor
---

One `...` menu per table row, for a compact table with a consistent look.

- New `WfoRowActionsMenu` and `WfoRowAction` type. The type has no EUI types, so a later move to another UI kit only changes the menu component.
- `WfoAdvancedTable` and `WfoStructuredSearchTable`: the expand icon column is replaced by a `...` column. "View details" is the first item. The new optional `getRowActions(row)` prop adds the page's own actions after it.
- Workflows and tasks lists: retry and "Show subscription delta" are items in the menu. The delta opens in a modal instead of a popover. The tasks list no longer shows an empty `...` column.
- Subscriptions list: the subscription actions are part of the row menu. `WfoSubscriptionActions` accepts `onCloseMenu` to render only its items inside a row menu.
- Scheduled tasks: "Delete" is an item in the menu. Metadata tasks: "Schedule task" is an item in the menu, the last column is gone.
- Workflows and tasks row actions live in one hook, `useProcessListRowActions` (menu items plus the delta modal).
- Deprecated, still exported but no longer used in the library: `WfoProcessListActions` and `WfoViewDetailsButton`.
