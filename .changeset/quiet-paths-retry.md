---
'@orchestrator-ui/orchestrator-ui-components': patch
---

Stop retrying a failed `search/paths` lookup forever. `useFieldsPathInfo` no longer retries 4xx responses (except 408 and 429), retries other failures with an exponential backoff, at most 3 attempts in total per field, ignores lookups that settle after the entity type changed, and no longer depends on the identity of the `fields` array.
