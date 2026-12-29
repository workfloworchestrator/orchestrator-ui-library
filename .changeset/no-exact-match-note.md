---
'@orchestrator-ui/orchestrator-ui-components': patch
---

Say "No exact match" in the confidence tooltip for a search match that has nothing to highlight

- A search can return a field that only resembles the search text, for example a semantic match. The tooltip showed such a field as plain text, without a hint why it matched. A `Search:` line without a highlight now ends with "(No exact match)".
- A match on a filter is unchanged: with an operator such as `!=` there is nothing to highlight, and the value is what the user asked for.
- The note needs the `retriever` of `matchingFields` (orchestrator-core 5.7.0 and later). Without it the tooltip stays as it was.
