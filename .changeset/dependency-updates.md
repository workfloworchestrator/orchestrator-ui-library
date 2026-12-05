---
"@orchestrator-ui/orchestrator-ui-components": minor
---

Dependency updates and export fixes.

- The `next` peer dependency is now `^16.4.5`.
- `dompurify` (`^3.5.1`) is now a dependency, `zod` is raised to `^4.6.7` and `undici` (via pydantic-forms) is set to `^8.12.2`.
- Confirmation mails in workflow steps and html documents in form summaries are rendered through the new `sanitizeHtml()` util.
- CSV exports: quotes inside a value are doubled, and a value that starts with `=`, `+`, `-`, `@`, a tab or a carriage return gets a leading `'`, so a spreadsheet shows it as text. Plain numbers such as `-5` are left as they are.
