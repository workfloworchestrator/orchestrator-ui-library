---
'@orchestrator-ui/orchestrator-ui-components': patch
---

Ask for confirmation before starting a workflow or task from a link that pre-fills its form (`subscriptionId` or `productId` in the URL). The start request is now sent only after the user clicks "Start". Workflow names are validated before they are used in API paths.
