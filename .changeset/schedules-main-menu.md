---
"@orchestrator-ui/orchestrator-ui-components": major
---

299 Schedules is now a main menu item directly below Tasks, at `/schedules` (list) and `/schedules/new` (form). It is no longer a Metadata sub-item or tab. The list page has its own "Schedules" header. Saved table settings for the schedules table are kept.

Breaking changes:

- `WfoScheduledTasksPage` is renamed to `WfoSchedulesPage` and `WfoScheduleTaskFormPage` to `WfoScheduleFormPage`.
- `PATH_METADATA_SCHEDULED_TASKS` and `PATH_METADATA_ADD_SCHEDULE_TASK_FORM` are removed. Use `PATH_SCHEDULES` (`/schedules`) and `PATH_SCHEDULES_NEW` (`/schedules/new`).
- New permission `PolicyResource.NAVIGATION_SCHEDULES` (`/orchestrator/schedules/`) controls the Schedules menu item. Your policy must allow it, otherwise the item is hidden.
- Translation keys moved: `main.metadataScheduledTasks` → `main.schedules`, `metadata.scheduledTasks.*` → `schedules.*` (plus `schedules.title`). `metadata.tabs.scheduledTasks` is removed.
- Apps must move their page files: replace `pages/metadata/scheduled-tasks.tsx` and `pages/metadata/schedule-task-form.tsx` with `pages/schedules/index.tsx` (`WfoSchedulesPage`) and `pages/schedules/new.tsx` (`WfoScheduleFormPage`). The old URLs show "page not found".
