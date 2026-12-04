---
"@orchestrator-ui/orchestrator-ui-components": minor
---

Refactor the metadata scheduled tasks page to use the GraphQL `scheduledTasks` search instead of the old query, in the structured search table.

- The page gets the search bar, filter builder, retriever selection and pagination, with the search in the URL. Only visible columns are requested, and a score column shows during a query or filter.
- New `getScheduledTasksSearch` endpoint (`useGetScheduledTasksSearchQuery`). The old `getScheduledTasks` endpoint is removed.
- The row details modal loads the full scheduled task when it opens, so columns that are hidden in the table are filled. Rows link to their subscription and show their form inputs when present.
- add subscription column to the schedules list and formInputs shown similarly to the delta view in workflows page.
