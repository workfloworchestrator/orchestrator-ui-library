---
'@orchestrator-ui/orchestrator-ui-components': patch
---

Stop retrying a failed `search/paths` lookup forever. `useFieldsPathInfo` no longer retries 4xx responses (except 408 and 429), retries other failures at most 3 times per field, and no longer depends on the identity of the `fields` array.
