---
'@orchestrator-ui/orchestrator-ui-components': major
---

Remove the old paged GraphQL list queries that the structured search lists replaced and that nothing uses anymore.

- Removed endpoints and hooks: `useGetProductsQuery`, `useGetProductBlocksQuery`, `useGetResourceTypesQuery`, `useGetWorkflowsQuery`, `useGetTasksQuery`, `useGetProcessListQuery` and their `useLazy...` variants. Use the `...ListSearch` hooks instead, for example `useGetProductListSearchQuery`.
- Removed the query documents and response types that went with them: `products`, `productBlocksQuery`, `resourceTypesQuery`, `workflowsQuery`, `tasksQuery`, `processListQuery`, `ProductsResponse`, `ProductBlocksResponse`, `ResourceTypesResponse`, `WorkflowsResponse`, `TasksResponse`, `ProcessListResponse`, `ProductBlockDefinitionsResult`, `ResourceTypeDefinitionsResult` and `TaskDefinitionsResult`.
