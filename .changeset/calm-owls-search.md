---
"@orchestrator-ui/orchestrator-ui-components": minor
---

Add a structured search version of the workflows and tasks list, using the GraphQL `processes` search. It requires orchestrator-core 5.8.0 or higher.

- `WfoWorkflowsListPage` and `WfoTasksListPage` use it with orchestrator-core 5.8.0 or higher and keep the previous list with older backends. The `overrideDefaultTableColumns` page prop only applies to the structured list.
- The structured list has the search bar, filter builder, retriever selection and pagination like the subscriptions list, plus bulk edit and a score column. It is exported as `WfoProcessesStructuredSearchList`.
- The structured list stores its table settings separately and takes over the hidden columns saved by the previous list. `useStoredTableConfig` takes an optional second argument `legacyLocalStorageKey` for this.
- New hook `useIsOrchestratorCoreVersionSupported(minimumVersion)` returns `{ isSupported, isLoading }`.
- Subscriptions list columns `productName`, `tag`, `customerFullname` and `customerShortcode` are now `product.name`, `product.tag`, `customer.fullname` and `customer.shortcode`. Hidden columns reappear once, and the csv exports are named by the translated column labels.
- `getSubscriptionListSearch` takes GraphQL fields in the payload `columns` (`'product.name'`, not `'subscription.product.name'`).
- `parseRuleGroupToFilters` moved from `subscriptionListTabs` to the `WfoStructuredSearchTable` utils.
