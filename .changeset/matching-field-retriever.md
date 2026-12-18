---
'@orchestrator-ui/orchestrator-ui-components': major
---

Show why a search result matched in the confidence tooltip, and build `WfoToolTip` on Base UI

- Each line of the confidence tooltip starts with `Search:` for a match on the search text or `Filter:` for a match on a filter. The search lists request the new `retriever` of `matchingFields`, which orchestrator-core 5.7.0 and later return. `MatchingField` has an optional `retriever` and the new type `MatchingFieldRetriever`.
- `WfoToolTip` is built on Base UI instead of `EuiToolTip`, so the table cell tooltips look like the other design system parts. Its props and behavior stay the same: it opens below the children, is at most 600px wide and wraps the children in a full width block. New optional props `side` and `delay`. `className` is still the class of the tooltip itself, but the EUI classes `.euiToolTip` and `.euiToolTipAnchor` are gone.
- Breaking: `WfoExpandingSearchRow` is removed. The table shows the matching fields in the confidence tooltip instead of a row below each result.
