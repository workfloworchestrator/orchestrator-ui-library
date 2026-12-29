---
'@orchestrator-ui/orchestrator-ui-components': patch
---

Keep the form and its values when submitting while the workflow engine is not running.

- A submit is now checked against the engine status before it is sent; when the engine is paused or pausing the existing "Workflow Engine is not running" popup is shown and the form stays as it is. This covers the start workflow/task forms and the form of a process step that is resumed.
- A 503 from the API is no longer turned into "An unexpected error occurred": it shows the same popup and keeps the form on the current page instead of navigating away.
- `useCheckEngineStatus` now uses the status returned by its refetch instead of the one from the render before it, so a pause that happened after the page was rendered is noticed on the first check.
- New `useEngineStatusSubmitGuard` hook (exported): put its ref on an element inside a form to get the same check on submit.
