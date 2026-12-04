---
"@orchestrator-ui/orchestrator-ui-components": minor
---

Refactor the workflows and tasks list to use the GraphQL `processes` search with the new structured search table

- Both pages get the search bar, filter builder, retriever selection and pagination like the subscriptions list, with the search and the page of a structured search in the URL. Only visible columns are requested, and a score column shows during a query or filter.
- change filter of `defaultWorkflowsListTabs` and `defaultTasksListTabs` to a list of statuses.
- `WfoProcessesList` takes `isTask` and `statuses` instead of `alwaysOnFilters`, `dataDisplayParams` and `setDataDisplayParam`. `processListObjectMappers` is removed, and the csv export of the list goes through the search export.
- Search list columns are keyed by the GraphQL path of their value. Subscriptions `productName`, `tag`, `customerFullname`, `customerShortcode` and processes `productName`, `tag`, `customer`, `customerAbbreviation` are now `product.name`, `product.tag`, `customer.fullname`, `customer.shortcode`. Hidden columns reappear once, and the csv exports are named by the translated column labels.
- `getSubscriptionListSearch` and the new `getProcessListSearch` take GraphQL fields in the payload `columns` (`'product.name'`, not `'subscription.product.name'`).
- `parseRuleGroupToFilters` moved from `subscriptionListTabs` to the `WfoStructuredSearchTable` utils.
- The process row details modal uses the shared row details search, so columns that are hidden in the table are filled.
