---
'@orchestrator-ui/orchestrator-ui-components': major
---

Add an optional `overrideDefaultTableColumns` prop to `WfoWorkflowsListPage` and `WfoTasksListPage` so apps can customize the column configuration of the lists while preserving the defaults.

- On the tasks list the override is applied after the task name column override.
- Breaking: the `getTableColumnConfig` prop of `WfoSubscriptionsListPage` is renamed to `overrideDefaultTableColumns`, the same name as on the workflows and tasks lists.
