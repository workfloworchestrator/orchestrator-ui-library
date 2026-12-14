---
'@orchestrator-ui/orchestrator-ui-components': patch
---

Ask for confirmation before starting a workflow or task from a link that pre-fills its form (`subscriptionId` or `productId` in the URL). The start request is now sent only after the user clicks "Start". Workflow names are validated before they are used in API paths.

**Action needed if your app overrides `startProcess`:** apps that replace the `startProcess` endpoint with `orchestratorApi.injectEndpoints({ ..., overrideExisting: true })` do not get the workflow name check. Build the path with the exported `toPathSegment()` helper, for example ``url: `processes/${toPathSegment(workflowName)}` ``. See [GHSA-73v9-4jrx-p5r2](https://github.com/workfloworchestrator/orchestrator-ui-library/security/advisories/GHSA-73v9-4jrx-p5r2).
