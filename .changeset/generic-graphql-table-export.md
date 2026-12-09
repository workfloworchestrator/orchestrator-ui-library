---
'@orchestrator-ui/orchestrator-ui-components': minor
---

Export structured-search tables through their GraphQL searches

- The CSV exports of the process, subscription and metadata lists run the committed GraphQL search in pages of 100, up to 1,000 rows, so the committed filters and selected columns are kept.
- The export follows the table: the CSV columns and headers come from the visible table columns, and a column can set `renderCsv` to write a nested list as text.
