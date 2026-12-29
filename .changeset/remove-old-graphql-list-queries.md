---
'@orchestrator-ui/orchestrator-ui-components': major
---

Remove the old paged GraphQL list queries that the structured search lists replaced and that nothing uses anymore.

- Removed endpoints and hooks: `useGetProductsQuery`, `useGetProductBlocksQuery`, `useGetResourceTypesQuery`, `useGetWorkflowsQuery`, `useGetTasksQuery` and their `useLazy...` variants. Use the `...ListSearch` hooks instead, for example `useGetProductListSearchQuery`.
- Removed the query documents and response types that went with them: `products`, `productBlocksQuery`, `resourceTypesQuery`, `workflowsQuery`, `tasksQuery`, `ProductsResponse`, `ProductBlocksResponse`, `ResourceTypesResponse`, `WorkflowsResponse`, `TasksResponse`, `ProductBlockDefinitionsResult`, `ResourceTypeDefinitionsResult` and `TaskDefinitionsResult`.
