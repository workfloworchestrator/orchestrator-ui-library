---
"@orchestrator-ui/orchestrator-ui-components": minor
---

One `...` menu per table row, for a compact table with a consistent look.

- New `WfoMenu`, `WfoMenuItem` and `WfoMenuSeparator`. They follow the Base UI Menu (`Menu.Root`, `Menu.Item`, `Menu.Separator`) with EUI inside, so a move to Base UI only changes these components. `useWfoMenu()` lets an item close the menu or open a modal. Tables wrap their rows in `WfoMenuModalHost`, so that modal stays open while the rows refresh. `WfoMenuItem` takes an icon component and gives every icon the same size and color.
- `WfoAdvancedTable` and `WfoStructuredSearchTable`: the expand icon column is replaced by a `...` column. "View details" is the first item. The new optional `renderRowActions(row)` prop adds the page's own menu items after it.
- Workflows and tasks lists: `WfoProcessListRowActions` shows `WfoProcessRetryMenuItem` and `WfoProcessDeltaMenuItem`. The delta opens in a modal instead of a popover. The tasks list no longer shows an empty `...` column.
- Subscriptions list: the subscription actions are a section below a separator in the row menu. Inside a `WfoMenu`, `WfoSubscriptionActions` renders only its compact items, and the menu stays open after a validate or reconcile starts so the item shows the running process.
- Scheduled tasks: "Delete" is a menu item. A failed delete shows its error toast once, instead of on every render. Metadata tasks: "Schedule task" is a menu item, the last column is gone.
- Deprecated, still exported but no longer used in the library: `WfoProcessListActions` and `WfoViewDetailsButton`.
