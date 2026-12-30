# @orchestrator-ui/orchestrator-ui-components

## 13.0.0

### Major Changes

- c2c94e3: Add an optional `overrideDefaultTableColumns` prop to `WfoWorkflowsListPage` and `WfoTasksListPage` so apps can customize the column configuration of the lists while preserving the defaults.
  
  - On the tasks list the override is applied after the task name column override.
  - Breaking: the `getTableColumnConfig` prop of `WfoSubscriptionsListPage` is renamed to `overrideDefaultTableColumns`, the same name as on the workflows and tasks lists.
- 731a80c: Refactor the schedules page to use the GraphQL `scheduledTasks` search instead of the old query, in the structured search table.
  
  - The page gets the search bar, filter builder, retriever selection and pagination, with the search in the URL. Only visible columns are requested, and a score column shows during a query or filter.
  - New `getScheduledTasksSearch` endpoint (`useGetScheduledTasksSearchQuery`). The old `getScheduledTasks` endpoint is removed.
  - The row details modal loads the full scheduled task when it opens, so columns that are hidden in the table are filled. Rows link to their subscription and show their form inputs when present.
  - add subscription column to the schedules list and formInputs shown similarly to the delta view in workflows page.
- a597a18: Show why a search result matched in the confidence tooltip, and build `WfoTooltip` on Base UI
  
  - Each line of the confidence tooltip starts with `Search:` for a match on the search text or `Filter:` for a match on a filter. The search lists request the new `retriever` of `matchingFields`, which orchestrator-core 5.7.0 and later return. `MatchingField` has an optional `retriever` and the new type `MatchingFieldRetriever`.
  - `WfoTooltip` is built on Base UI instead of `EuiToolTip`, so the table cell tooltips look like the other design system parts. Its props and behavior stay the same: it opens below the children, is at most 600px wide and wraps the children in a full width block. New optional props `side` and `delay`. `className` is still the class of the tooltip itself, but the EUI classes `.euiToolTip` and `.euiToolTipAnchor` are gone.
  - Breaking: `WfoExpandingSearchRow` is removed. The table shows the matching fields in the confidence tooltip instead of a row below each result.
- b2d6c24: Remove the old paged GraphQL list queries that the structured search lists replaced and that nothing uses anymore.
  
  - Removed endpoints and hooks: `useGetProductsQuery`, `useGetProductBlocksQuery`, `useGetResourceTypesQuery`, `useGetWorkflowsQuery`, `useGetTasksQuery`, `useGetProcessListQuery` and their `useLazy...` variants. Use the `...ListSearch` hooks instead, for example `useGetProductListSearchQuery`.
  - Removed the query documents and response types that went with them: `products`, `productBlocksQuery`, `resourceTypesQuery`, `workflowsQuery`, `tasksQuery`, `processListQuery`, `ProductsResponse`, `ProductBlocksResponse`, `ResourceTypesResponse`, `WorkflowsResponse`, `TasksResponse`, `ProcessListResponse`, `ProductBlockDefinitionsResult`, `ResourceTypeDefinitionsResult` and `TaskDefinitionsResult`.
- 8608102: 299 Schedules is now a main menu item directly below Tasks, at `/schedules` (list) and `/schedules/new` (form). It is no longer a Metadata sub-item or tab. The list page has its own "Schedules" header. Saved table settings for the schedules table are kept.
  
  Breaking changes:
  
  - `WfoScheduledTasksPage` is renamed to `WfoSchedulesPage` and `WfoScheduleTaskFormPage` to `WfoScheduleFormPage`.
  - `PATH_METADATA_SCHEDULED_TASKS` and `PATH_METADATA_ADD_SCHEDULE_TASK_FORM` are removed. Use `PATH_SCHEDULES` (`/schedules`) and `PATH_SCHEDULES_NEW` (`/schedules/new`).
  - New permission `PolicyResource.NAVIGATION_SCHEDULES` (`/orchestrator/schedules/`) controls the Schedules menu item. Your policy must allow it, otherwise the item is hidden.
  - Translation keys moved: `main.metadataScheduledTasks` → `main.schedules`, `metadata.scheduledTasks.*` → `schedules.*` (plus `schedules.title`). `metadata.tabs.scheduledTasks` is removed.
  - Apps must move their page files: replace `pages/metadata/scheduled-tasks.tsx` and `pages/metadata/schedule-task-form.tsx` with `pages/schedules/index.tsx` (`WfoSchedulesPage`) and `pages/schedules/new.tsx` (`WfoScheduleFormPage`). The old URLs show "page not found".

### Minor Changes

- 16e6af1: Base token layer: restyle the library with 4 values
  
  - New public tokens `--wfo-base-color-primary`, `--wfo-base-space`, `--wfo-base-radius` and `--wfo-base-font-size`. The other tokens derive from them at runtime and a token you already override still wins. They work on `:root` only.
  - New Storybook story "Design tokens / Theme builder": try the 4 values, see contrast warnings, and copy the CSS.
  
  **Nothing breaks.** Defaults look the same, except in dark mode: the primary color changes from `#61a2ff` to `#6aa0ea` and its hover from `#85b7ff` to `#89b4ee`.
- 80ca792: Refactor the workflows and tasks list to use the GraphQL `processes` search with the new structured search table
  
  - Both pages get the search bar, filter builder, retriever selection and pagination like the subscriptions list, with the search and the page of a structured search in the URL. Only visible columns are requested, and a score column shows during a query or filter.
  - change filter of `defaultWorkflowsListTabs` and `defaultTasksListTabs` to a list of statuses.
  - `WfoProcessesList` takes `isTask` and `statuses` instead of `alwaysOnFilters`, `dataDisplayParams` and `setDataDisplayParam`. `processListObjectMappers` is removed, and the csv export of the list goes through the search export.
  - Search list columns are keyed by the GraphQL path of their value. Subscriptions `productName`, `tag`, `customerFullname`, `customerShortcode` and processes `productName`, `tag`, `customer`, `customerAbbreviation` are now `product.name`, `product.tag`, `customer.fullname`, `customer.shortcode`. Hidden columns reappear once, and the csv exports are named by the translated column labels.
  - `getSubscriptionListSearch` and the new `getProcessListSearch` take GraphQL fields in the payload `columns` (`'product.name'`, not `'subscription.product.name'`).
  - `parseRuleGroupToFilters` moved from `subscriptionListTabs` to the `WfoStructuredSearchTable` utils.
  - The process row details modal uses the shared row details search, so columns that are hidden in the table are filled.
- 9a4af5c: Override the `--wfo-*` design tokens with one plain CSS file
  
  - Set only the tokens you want to change in your own CSS file, with the same selectors as the library (`:root`, `:root[data-wfo-color-mode='dark']` and the `prefers-color-scheme: dark` block). Import the file in `_app` after the library import. All other tokens keep the library values, also after an upgrade. See the new guide "Customize design tokens". The token names are in `src/tokens/generated/tokens.css` in the package. Renaming or removing a token is a breaking change from now on.
  - New `mapThemeModificationsToTokenCss(themeModifications)` turns your EUI theme modifications into the starting CSS for that file. Use it once, then edit the file by hand. It writes only values that differ from `wfoThemeModifications`, and its header comment lists related tokens to check and keys that have no token. Type: `WfoThemeModifications`.
  - `mapThemeModificationsToTokenCss` is deprecated from the start. It is removed after EUI is gone from the library. Keep passing your theme modifications to `EuiProvider` for the EUI parts.
  
  **Nothing breaks.** Without an override file the app looks the same.
- 468fa98: Export structured-search tables through their GraphQL searches
  
  - The CSV exports of the process, subscription and metadata lists run the committed GraphQL search in pages of 100, up to 1,000 rows, so the committed filters and selected columns are kept.
  - The export follows the table: the CSV columns and headers come from the visible table columns, and a column can set `renderCsv` to write a nested list as text.
- ae54e7f: The subscription actions and the product status field use the design system popover, without `EuiPopover`
  
  - Breaking: `WfoPopover` is removed. Use `WfoPopoverRoot`, `WfoPopoverTrigger` and `WfoPopoverPopup`. Pass your button as `render` to the trigger, without an `onClick` that opens the popover. `isPopoverOpen` and `closePopover` become `open` and `onOpenChange` on the root. There is no `isLoading`: render your own spinner in the popup.
  - `WfoSubscriptionActions` and `WfoMetadataStatusField` keep their props. Their buttons are now a `WfoButton`, and the "Actions" button is outlined instead of tinted. Focus is no longer kept inside the popover, so Tab out of it closes it.
  - Fix: every action in the subscription actions menu is highlighted on hover, not only "Set in Sync". The actions are now buttons, so they also work with the keyboard.
- 5b3dbd8: Add a "Retry selected" button to the bulk edit of the active tasks list.
  
  - `WfoStructuredSearchTable`'s `bulkEditConfiguration` takes an optional `renderActions` that renders actions on the selected rows next to the select all button.
  - `WfoProcessesList` takes an optional `bulkEditConfiguration`.
  - The number of selected rows is shown below the bulk edit buttons.
  - New `useBulkProcessActionMutation` for the bulk endpoint (`resume`, `abort`, `delete` and `note` actions).
- 3b957c4: Add `useGetSchedulesForWorkflowName`, which returns the schedules of the workflows whose name contains the given name, ordered by next run time.
- 375f423: New design system part `WfoSeparator`, built on the Base UI Separator: a horizontal or vertical line with the props `orientation` and `className`. It has 16px of space around it; a class can change this by setting `--wfo-separator-margin` to a space token. The library uses it for every line that was an `EuiHorizontalRule`, so these are now a `div` with the role `separator` instead of an `hr`. The line takes its color from `--wfo-color-border-default`. If an app changes `borderBaseSubdued` only through `EuiProvider`, it must also set `--wfo-color-border-default`.
- 594c5d5: The New subscription and New task buttons are built on Base UI, without EUI
  
  - `WfoStartWorkflowComboBox` and `WfoStartTaskComboBox` keep their props and look like before. What works differently: the dropdown closes when you choose an option. Focus is no longer kept inside the dropdown, so Tab out of it closes it. A long option name wraps instead of being cut off. The clear button of the search field is not in the Tab order.
  - `WfoButton` looks like `EuiButton`:
    - Primary has the blue of the Workflow Orchestrator theme: `#0077C8` (hover `#1750BA`), in dark mode `#0167AD` (hover `#3788FF`), with white text.
    - Danger: `#C61E25` (hover `#A71627`), in dark mode `#BD271F` (hover `#EE4C48`), with white text. Secondary and ghost use the link color, or `--wfo-color-text-danger` for danger.
    - Size `medium` is 40px high, with 14px text in weight 450 and the same spacing as `EuiButton`. The text is in its own `<span>`.
    - New size `xsmall`: 24px high with 12px text. `small` stays 28px.
    - Secondary draws its outline inside the button (`box-shadow`) instead of with a border, so all variants have the same size.
  - New design system parts, without EUI:
    - `WfoFlexGroup` and `WfoFlexItem`, like `EuiFlexGroup` and `EuiFlexItem`. `gap` takes a space token (default `200`, 16px, like the EUI default). Also `direction`, `alignItems`, `justifyContent`, `isWrapping` and `isResponsive` (default on: below 768px a row wraps and its items take the full width, like EUI). `WfoFlexItem grow` is `true` (default), `false` or 1 to 10.
    - `WfoPopoverRoot`, `WfoPopoverTrigger` and `WfoPopoverPopup`, instead of `EuiPopover`. The popup sits 4px from the trigger. Escape and a click outside close it, and focus goes back to the button. Props `side`, `align` and `padding` (a space token).
    - `WfoInlineCombobox`, instead of `EuiSelectable` for choosing one option: a search field above the list. The options are a flat list, like in EUI: an option with `isGroupLabel` starts a group. Props: `renderOption`, `filterOptions` (replaces the search), `isPreFiltered` with `searchValue` and `onSearchChange` (for a search on the server), `emptyMessage`, `searchPlaceholder` and `clearSearchLabel`. `filterInlineComboboxOptions` is the default search.
    - `WfoTooltip` (`content`, `side`, `delay`) instead of `EuiToolTip`, and `WfoHighlight` instead of `EuiHighlight`.
    - Icon `WfoMagnifyingGlass`.
  - Design tokens:
    - Font sizes and line heights count from the 14px root font size of the page: 14px is `1rem`. The app has this root, and Storybook now sets it too. Before, text in the design system parts was 12.5% too small in the app. The token source has them in px and the build converts them to rem.
    - All colors of the theme are in the token files, and `wfoThemeModifications` reads them from there (`wfoColorValues`), so each color is set in one place. EUI parts look exactly as before.
    - Text, heading, subdued and link text, borders, the subdued background and the dark page background now have the colors of the Workflow Orchestrator theme.
    - New: `--wfo-font-weight-medium` (450), `--wfo-color-brand-primary`, `--wfo-color-brand-accent`, `--wfo-color-text-accent`, `--wfo-color-text-success`, `--wfo-color-text-warning`, `--wfo-color-text-danger`, `--wfo-color-text-disabled`, `--wfo-color-text-inverse`, `--wfo-color-icon-subdued`, `--wfo-color-border-field`, `--wfo-color-background-neutral`, `--wfo-color-background-disabled`, `--wfo-color-background-accent`, `--wfo-color-background-floating`, `--wfo-color-background-highlight`, `--wfo-color-background-attention`, `--wfo-color-background-header`, `--wfo-color-background-inverse`, `--wfo-color-status-warning-base`, `--wfo-color-shadow`, `--wfo-shadow-floating`, and the stacking layers `--wfo-layer-popover` and `--wfo-layer-tooltip`.
  - Texts in `common`, in English and Dutch: `clearSearchInput`, `filterOptions`, `noMatchingOptions` and `productStatus`. Apps get them from the library and can still override them.
- 23889f8: New start page summary cards, built on a first set of design system parts
  
  - `WfoSummaryCards` shows the cards in a grid of up to 3 columns. Users can drag the cards into a new order (also with the keyboard), open and close them one by one or all at once, and reset the order. The order and the open cards are saved in the browser. Give every card a unique `key`: it identifies the card in the saved order. Without it every card still shows, but the saved order and open cards do not fit; in development the console shows an error. New optional prop `storageKey`, for a second `WfoSummaryCards` on the same site.
  - `WfoSummaryCard` opens and closes. Inside `WfoSummaryCards` the saved state decides; on its own it starts open, like before (`defaultExpanded`). New props: `color` (`success` green, `info` blue, `warning` orange, `danger` red; default `info`) and `icon` (your own icon in the tile). You decide which color fits.
  - The six ready-made start page cards take an optional `color`: a fixed color (`"warning"`), or a rule that gets the count, for example `color={(count) => (count === 0 ? 'success' : 'info')}`. Without it they keep their defaults: green for active and my workflows, blue for subscriptions and products, and red above 0 / green at 0 for failed tasks and out of sync subscriptions (before: always red). Type: `SummaryCardColor`.
  - Design tokens: `--wfo-*` CSS variables for light and dark mode. Space: `--wfo-space-50` to `--wfo-space-800` (100 = 8px). Font sizes in rem, by use: `--wfo-font-size-body-small/default/large`, `--wfo-font-size-heading-level-1` to `-6` and `--wfo-font-size-display`, each with its own `--wfo-font-line-height-*`. Radius: `--wfo-radius-none/small/medium/full`. Also `--wfo-border-width-*` and `--wfo-focus-outline-*`. The library imports its own `dist/index.css`, so apps need no change. `WfoPageTemplate` sets the mode; without it, set `data-wfo-color-mode` on `<html>`, or the OS setting decides.
  - Design system parts, without EUI: `WfoGrid` (`gap`), `WfoPanel` (`padding`; both take a space token like `200`), `WfoCollapsible*`, `WfoButton` (variants `primary`, `secondary`, `ghost`; color `danger`; sizes; icon at start or end; `isLoading`; `isFullWidth`), `WfoLink`, `WfoList`, `WfoSortableList` (with translatable screen reader `announcements`), `WfoSortableItem` (with its own drag handle), `WfoSpinner`, `WfoSkeleton`, `WfoIconTile` (`color`) and `WfoHeading` (`level` for the tag, `appearanceLevel` for the look, both 1 to 6).
  - Prop names in the design system: `variant` (how it is drawn), `color` (the color set by meaning), `size`.
  - Fix: `WfoExclamationTriangle` was smaller than its box and not centered. It now fills its box like the other icons, so it looks a little bigger.
  
  **Nothing breaks.** The items below still work and look the same, but they are deprecated and will be removed in the next major version. In development, the console shows a warning once, with what to use instead.
  
  | Deprecated                    | Use instead                                                                       |
  | ----------------------------- | --------------------------------------------------------------------------------- |
  | `WfoSummaryCard headerStatus` | `color`: `Success` → `"success"`, `Error` → `"danger"`, `Neutral` → `"info"`      |
  | `WfoSummaryCard headerBadge`  | `icon={<YourIcon />}`; the tile color comes from `color`                          |
  | `WfoSummaryCardHeader`        | `WfoSummaryCard` (props `color` and `icon`), or `WfoIconTile` in your layout      |
  | `WfoSummaryCardList`          | `WfoList`                                                                         |
  | `WfoSummaryCardListItem`      | `WfoListItem` inside a `WfoList`, with a `WfoLink` for a link                     |
  | `getNumberOfColumns`          | `WfoGrid` with `maxColumns`                                                       |
- c280822: New design system part `WfoToggleGroup` with `WfoToggleGroupItem`, built on the Base UI Toggle Group: a pill-shaped row of toggle buttons that share one state, with the look of the AND/OR switch of the structured search. Props `size` (`small` or `medium`), `isFullWidth`, `disallowEmptySelection` (keeps at least one item pressed, like React Aria), `multiple`, `orientation`, and `value`, `defaultValue` and `onValueChange`. An item takes an `icon`.

### Patch Changes

- f1364f3: Ask for confirmation before starting a workflow or task from a link that pre-fills its form (`subscriptionId` or `productId` in the URL). The start request is now sent only after the user clicks "Start". Workflow names are validated before they are used in API paths.
  
  **Action needed if your app overrides `startProcess`:** apps that replace the `startProcess` endpoint with `orchestratorApi.injectEndpoints({ ..., overrideExisting: true })` do not get the workflow name check. Build the path with the exported `toPathSegment()` helper, for example ``url: `processes/${toPathSegment(workflowName)}` ``. See [GHSA-73v9-4jrx-p5r2](https://github.com/workfloworchestrator/orchestrator-ui-library/security/advisories/GHSA-73v9-4jrx-p5r2).
- e19acc9: Change the default active processes filter in workflows and tasks list page to 'not in statuses' filter instead of 'in status' for increased search speed.
- 5e98a55: Fix column popover search field not always being focussed
- b659814:
- 1300b72: 328 Subscription actions menu show a spinner while the other button is disabled, optimistically start loading preventing double click starting issue, fix flickering of spinner.
- fdb9d8a: Indent the full paths below their field in the filter builder's field selector dropdown
- 2202a30: Say "No exact match" in the confidence tooltip for a search match that has nothing to highlight
- 56d8292: Build the library with `@reduxjs/toolkit` 2.14.0. The published type files copy types from the toolkit version used for the build. A build with 2.16.0 broke apps on an older toolkit with many "implicitly has an 'any' type" errors. Apps on `@reduxjs/toolkit` 2.14.0 or newer work (tested with 2.14.0 and 2.16.0). Apps on 2.13.0 or older get type errors.
- e235cf5: 266 Add the processes actions to the workflows and tasks list pages
- 33536ae: Standardized on 95px for id columns

## 12.3.0

### Minor Changes

- bf21119: Dependency updates and export fixes.
  
  - The `next` peer dependency is now `^16.4.5`.
  - `dompurify` (`^3.5.1`) is now a dependency, `zod` is raised to `^4.6.7` and `undici` (via pydantic-forms) is set to `^8.12.2`.
  - Confirmation mails in workflow steps and html documents in form summaries are rendered through the new `sanitizeHtml()` util.
  - CSV exports: quotes inside a value are doubled, and a value that starts with `=`, `+`, `-`, `@`, a tab or a carriage return gets a leading `'`, so a spreadsheet shows it as text. Plain numbers such as `-5` are left as they are.

## 12.2.0

### Minor Changes

- 694584d: One `...` menu per table row, for a compact table with a consistent look.
  
  - New `WfoMenu`, `WfoMenuItem` and `WfoMenuSeparator`. They follow the Base UI Menu (`Menu.Root`, `Menu.Item`, `Menu.Separator`) with EUI inside, so a move to Base UI only changes these components. `useWfoMenu()` lets an item close the menu or open a modal. Tables wrap their rows in `WfoMenuModalHost`, so that modal stays open while the rows refresh. `WfoMenuItem` takes an icon component and gives every icon the same size and color.
  - `WfoAdvancedTable` and `WfoStructuredSearchTable`: the expand icon column is replaced by a `...` column. "View details" is the first item. The new optional `renderRowActions(row)` prop adds the page's own menu items after it.
  - Workflows and tasks lists: `WfoProcessListRowActions` shows `WfoProcessRetryMenuItem` and `WfoProcessDeltaMenuItem`. The delta opens in a modal instead of a popover. The tasks list no longer shows an empty `...` column.
  - Subscriptions list: the subscription actions are a section below a separator in the row menu. Inside a `WfoMenu`, `WfoSubscriptionActions` renders only its compact items, and the menu stays open after a validate or reconcile starts so the item shows the running process.
  - Scheduled tasks: "Delete" is a menu item. A failed delete shows its error toast once, instead of on every render. Metadata tasks: "Schedule task" is a menu item, the last column is gone.
  - Deprecated, still exported but no longer used in the library: `WfoProcessListActions` and `WfoViewDetailsButton`.
- 12299e0: Refactor the metadata resource types page to use the GraphQL `resourceTypes` search instead of the old query, in the structured search table.
  
  - The page gets the search bar, filter builder, retriever selection and pagination, with the search in the URL.
  - New `getResourceTypeListSearch` endpoint (`useGetResourceTypeListSearchQuery`). The old `getResourceTypes` endpoint is kept.
- 6bef1b4: Refactor the metadata workflows and tasks pages to use the GraphQL `workflows` search instead of the old query, in the structured search table.
  
  - The pages get the search bar, filter builder, retriever selection and pagination, with the search in the URL. Only visible columns are requested, and a score column shows during a query or filter.
  - New `getWorkflowListSearch` endpoint (`useGetWorkflowListSearchQuery`), shared by both pages through the new `WfoWorkflowDefinitionsList`. The product tags and scheduled columns are not searchable, so they cannot be sorted or filtered.
  - The old `getWorkflows` and `getTasks` endpoints are kept. The `workflowListObjectMapper` and `taskListObjectMapper` are removed.
  - The row details modal loads the full workflow or task when it opens, so columns that are hidden in the table, such as the product tags, are filled.

### Patch Changes

- a113d9e: 295 Fixes for the new (beta) workflow layouts:
  
  - Start workflow: a modify or terminate workflow shows which subscription it changes (product, customer, link to the subscription) under the title.
  - Start workflow: a summary page counts as the last page, so the step list shows no "Next steps" placeholder there.
  - Start workflow: while the next page loads, a skeleton in the shape of a step shows instead of "Loading...", so the panel keeps its size.
  - Start workflow: on the first load the known parts show at once ("Step 1", step 1 as the current step in the step list); the workflow title, subscription line, step title and fields show a skeleton of their size until they load, so nothing moves.
  - Process detail: the websocket badge, the information link and the status badge each keep their own space (they overlapped, most visibly when the websocket is disconnected).
  - Process detail (new layout): the shadows of the step cards no longer show next to and below the sticky header while you scroll (the header is wider than the content and has space at its bottom). A timeline click now scrolls the step to just below the header.
  - Process detail (new layout): sticky lines of the code viewer in an open step no longer show over the sticky header.
  - Both pages (new layout): the open user guide has a border on all sides; its right side was open above and below the tab.
  - Both pages: the collapsed user guide is no longer cut off at the top when you scroll to the bottom of the page.
- 6b23f18: Fix console warning
- 63bf9a0: Fix closing confirmation dialogs with the close icon or Escape key.
- 2652fb1: Remove searchPath customer_name and customer_abbreviation
  
  - Add an optional `getTableColumnConfig` callback to `WfoSubscriptionsListPage` so apps can customize column configuration while preserving the defaults.

## 12.1.0

### Minor Changes

- bfb0a7f: 295 New layouts (beta) for the start-workflow and process detail pages, behind a "Layout: Classic | New (beta)" toggle. The toggle is off by default: set `showBetaWorkflowLayoutToggle` in the `OrchestratorConfig` (the app reads it from its own env var, e.g. `SHOW_BETA_WORKFLOW_LAYOUT_TOGGLE`) to show it. Without it only the classic layout shows. The choice is stored in localStorage.
  
  - Start workflow: vertical step list as a rail that expands on hover or focus, Back link above the step title, Next and Cancel under the form, focus moves to the step title on each step change.
  - Start workflow: the step count stays correct when you go back.
  - Start workflow: the Next button has the same `id` and `data-testid` (`button-submit-form-submit`) as in the classic layout. Escape in a dropdown or dialog no longer collapses the step list.
  - Start workflow: list fields (`WfoBetaArrayField`) as cards with add and remove buttons with text. Cards follow the backend field layout when wider than 640px (narrower cards show one field per line). A list of lists shows each group as a box with "Add item" inside and "Add group" below; a group keeps at least 1 item, and a required list keeps at least 1 group.
  - Workflow guide as an edge tab (`WfoTuckedGuide`, `WfoEdgeTab`) next to the form; opening it does not move the form.
  - Process detail: compact header with an info line, failure banner and step label in the timeline.
  - `WfoPydanticForm` accepts custom `renderers` and `componentOverrides`. An app's own matchers still win over `componentOverrides`.
  - `createWfoBetaArrayField(useOptions)` makes a list field with its own item label, add button text, leading field and lock reason. `useIsBetaLayout` and `BetaPageFieldsContext` let app fields follow the new layout.
  - `WfoReactSelect`: the refresh button moved to the right, has a tooltip and is disabled while loading.
  - Form fields (also in the classic layout and in search fields) use EUI's form background colours, so enabled fields no longer look disabled.
  - Small props: `WfoContentHeader` `spacerSize`, `WfoProcessStatusBadge` `size`, `WfoTimeline` `labelIndex` and `labelColor`.
- 31b770e: Make action menu and row icons consistent across tables
  
  - New `WfoViewDetailsButton`: one "show all columns in detail view" button (hover state and tooltip) used by `WfoAdvancedTable` and `WfoStructuredSearchTable`.
  - Workflows list: the `...` menu is first and only shows for rows that can be retried. The column is left out when no row on the page can be retried. The `</>` delta icon is the last column.
  - Scheduled tasks list: the delete button is the first column, with a grey 20px icon. `WfoButtonWithConfirm` accepts any `IconType` for `iconType`.
  - `WfoFirstPartUUID`: the text is vertically centred with its copy icon.
- 5ad080f: Refactor the metadata product blocks page to use the GraphQL `productBlocks` search instead of the old query, in the structured search table.
  
  - The page gets the search bar, filter builder, retriever selection and "show more" pagination, with the search in the URL. Only visible columns are requested, and a score column shows during a query or filter.
  - New `getProductBlockListSearch` endpoint (`useGetProductBlockListSearchQuery`). The old `getProductBlocks` endpoint is kept.
  - The row details modal loads the full product block when it opens, so columns that are hidden in the table are filled.
- 74629b4: The metadata products list and the subscriptions list now use the structured search table with a GraphQL search.
  
  - The metadata products page searches through the new `getProductListSearch` endpoint (`useGetProductListSearchQuery`) instead of the old query. The old `getProducts` endpoint is kept.
  - Both lists get the search bar, filter builder, retriever selection and "show more" pagination, with the search in the URL. Only visible columns are requested, and a score column shows during a query or filter.
  - Search list columns are keyed by the GraphQL path of their value. Subscriptions `productName`, `tag`, `customerFullname` and `customerShortcode` are now `product.name`, `product.tag`, `customer.fullname` and `customer.shortcode`. Their stored hidden columns are migrated once; the workflow and task lists keep their original column keys. The csv exports are named by the translated column labels.
  - `getSubscriptionListSearch` takes GraphQL fields in the payload `columns` (`'product.name'`, not `'subscription.product.name'`).
  - `WfoStructuredSearchTable` and `WfoFilterBuilder` require an `entityKind`, which sets the search paths that the filter builder and column filters resolve. A data column can declare a `searchPath` for sorting, filtering and export.
  - New hooks `useStructuredSearchState` and `useSearchExport` share the search state and csv export of the lists.
  - The csv export of the metadata products list keeps using the old `getProducts` query, because the search export has no response columns for the nested `productBlocks` and `fixedInputs` lists and left those columns out. It lives in `pages/metadata/productListExport.ts` (`useProductListExport`), takes the committed text query and sort order, and still exports all columns, hidden or not. Like the other metadata lists, it exports at most `MAXIMUM_ITEMS_FOR_BULK_FETCHING` rows.
  - The subscriptions list no longer duplicates rows when a loaded page is refetched after an invalidation, such as a note edit.
  - The row details modal of the subscription list loads the full row when it opens, so columns that are hidden in the table are filled. When loading the details fails, the modal shows the error instead of staying empty; `WfoRowDetails` takes an optional `error` for this. `WfoStructuredSearchTable` takes an optional `renderRowDetails` for custom modal content and a `detailModalTitle`, and the new `WfoRowDetails` renders the row as a key value table with a loading state.
- d4d6e81: Sign in again, instead of signing out, when the access token is no longer valid
  
  - On a REST 401 or a GraphQL `not_authenticated` error the user is sent to sign in again (`signIn()`), not signed out. With an active login at the identity provider the user comes back on the same page without a password. With one provider the next-auth sign-in page is skipped. `events.signOut` no longer runs on an expired token; it still runs on Log out.
  - Many failed calls at the same time give one sign-in. More than 3 sign-ins within a minute signs the user out, to stop a redirect loop.
  - The session is fetched once for all API calls and reused until shortly before `accessTokenExpiresAt` (seconds since epoch). Apps without `accessTokenExpiresAt` only share calls made at the same moment.
  - When the server sets `session.error` (for example `RefreshAccessTokenError` from a failed token refresh), `WfoAuth` shows a spinner and signs in again.

### Patch Changes

- 890eebc: Reintroduced shadow around workflow step

## 12.0.0

### Major Changes

- e7b88de: Switch the repository to pnpm and declare the runtime dependencies `react-hook-form` and `refractor`, which were previously only resolved through hoisting. Also ship `version-compatibility.json` with the package.

### Patch Changes

- f883e95: Fixes and/or button styling

## 11.0.0

### Major Changes

- 29d7158: Removed the Search (beta) page and its related code.
  
  Removed exports:
  
  - Components: `WfoSearch`, `WfoSearchResults`, `WfoSearchResultItem`, `WfoSearchEmptyState`, `WfoSearchLoadingState`, `WfoSearchMetadataHeader`, `WfoSearchPaginationInfo`, `WfoPathBreadcrumb`, `FilterGroup`, `WfoConditionRow` (and its selectors), `WfoValueControl`, `WfoAvailabilityCheck`, `WfoBackendUnavailable`.
  - Search page utils from `WfoSearchPage/utils` (e.g. `buildSearchParams`, `isFilterValid`, `getDetailUrl`, `ENTITY_TABS`).
  - Hooks: `useSearchAvailability`.
  - RTK: `useLazySearchQuery`, `useSearchWithPaginationMutation`, `useCheckSearchAvailabilityQuery`, `SearchPaginationPayload`.
  - The `search.availability` and search page-only `search.page` translations.
  
  `WfoHighlightedText` is still exported, it moved to `components/WfoHighlightedText`.
  If your app has a `/search` page or a `Search` menu item using `WfoSearch`, remove them.

### Minor Changes

- 44ed197: The subscriptions list page now uses the GraphQL `subscriptions` search instead of the REST search endpoint.
  
  - Only the visible columns are requested.
  - The optimistic note edit patches the new cache shape.
  - camelCase highlight_indices and matching_fields.
- 14461c1: Update the header badges; badge for (failed) workflows added, layout updated (no more background
  color, lighter text).
  Fix gradient at bottom of table settings modal on dark mode
- 0ef2cf0: Add the Websocket badge to the header of the Subscriptions list page
- 50c1cec: Don't render md soft line breaks in workflow guides
- c133981: Add the WFO agent's chat popup (`@orchestrator-ui/orchestrator-agent-chat`) to every page of a deployment that sets `orchestratorAgentUrl`; the person's access token goes along.

### Patch Changes

- 6faecea: 2834 Fix stale subscription list data when more pages are loaded
  
  - Request only the current page so refetches reload what is shown
  - Page structured searches by offset and store the page in the URL
  - Page text queries with cursors, the right chevron loads the next page
  - Show the total next to the pagination
  - Add the LIST cache tag to the subscription list search
- 0bee68e: 2791 Sign out when a GraphQL response reports `not_authenticated` with HTTP 200, as orchestrator-core does. Previously only non-2xx responses were checked, so GraphQL never triggered the sign-out on an expired session
- ac16332: 2790 Treat a GraphQL response with errors and no data (e.g. access denied) as a query error instead of successful `null` data, so the page no longer crashes for a signed-in user without permissions
- e28ac7d: Reset the bulk edit selection whenever the data changes (e.g. after a filter's been applied)
- 0047052: 281 Show only Fuzzy retrieval type when embedding setting is false
- f46e514: Rename the "Scheduled tasks" metadata tab and menu item to "Schedules"
- 94bec7b: Remove the search info icon and its outdated TSV help text from WfoAdvancedTable
- a91f576: 245 Add lock icon to unpriviliged tasks

## 10.4.0

### Minor Changes

- 4015a59: Add a UI feature toggle to configure the initial expanded state of the workflow user-guide.

## 10.3.0

### Minor Changes

- 31a5c66: Align pydantic form inputs on the same layout row.
  - Inputs are pushed to the bottom of their row, and error messages are shown in a reserved space below the input so they no longer move it.
  - Errors are truncated to one line, with the full text on hover.
  - The integer field is now full width when the field has a `layout`.
- 686dd28: Export the subscriptions list through the new `POST /search/{entity}/export` endpoint, so exports are no longer limited to the 100 results of a normal search. The backend caps the export at `SEARCH_MAX_EXPORT_LIMIT` (default 1000), and a toast shows when not all results were exported. Requires orchestrator-core 5.6.0 or later.
- 5e3c2a2: 1707 Show process steps as minimal, standard or verbose based on the step importance from the backend. Replaces the "Expand all" toggle with a Minimal | Standard | Verbose selector.

### Patch Changes

- 4e6d55a: Bump minimal version of pydantic-forms package
- 0de5bc0: Show the values of label fields rendered inside an array field, and for empty array fields with maxItems 0 show "No items available" and hide the plus button
- b1029e7: Fix "does not contain" errors on nested properties. ParseCEL originally only recognizes 2 level deep properties.
  This change adds support nested negated like expressions that are more than two levels deep such as `!subscription.product.description.contains("SURF")`

## 10.2.1

### Patch Changes

- 5c1d048: Trigger changeset generation fix

## 10.2.0

### Minor Changes

- e8c3a86: 1842 Optional `startWorkflowLabel` and `startWorkflowGroups` config to label the New subscription dropdown by product description and group it under headings
- 97a4b7c: 260 Add options button and bulk edit mode for WfoStructuredTable

### Patch Changes

- 005fa95: Fixes broken action menu in compact mode
- b517774: 262 Show error toast message on export failure, handle error message format
- 825c206: Upgrades to latest pydantic forms version

## 10.1.0

### Minor Changes

- d9455c9: Add automatic color mode that follows the operating system, including live theme changes and loading screens. The header theme button shows the current mode and opens a menu to pick light, dark, or auto. Everyone starts on auto after upgrading; light/dark choices saved by the previous toggle are not carried over.
- 5373838: We've updated the way we present the match results (of the submitted query / filter). Before we used to show it on hover of the row (which was kind of a nuisance from a UX-perspective), now we've added a dedicated column for it showing the score of the match, and we show which fields are matched on in a popover (which you'll see when hovering over the "score" cell).

### Patch Changes

- db962b5: Stop signing the user out on HTTP 403 from the REST API. A 403 is an authorization denial for a logged-in user; only 401 ends the session. The `detail` of the 403 is now shown in a toast when starting a workflow or resuming a step is not allowed. REST 403s on other requests surface as error states instead of a logout.
- e6fe079: 230 Fix filter for insync column + add buttons for search true and false boolean value

## 10.0.2

### Patch Changes

- 3fb1b84: Fix published npm package missing the `dist` folder. The package now declares an explicit `files` list so `dist` is always included regardless of `.gitignore` rules.

## 10.0.1

### Patch Changes

- 3d7d0e5: Fixes broken build

## 10.0.0

### Major Changes

- 46d19ce: Upgrades most packages to their newest major version. It includes
  - `@elastic/eui` from 113 to 122. The peer dependency now requires `@elastic/eui@^122.1.0` (and transitively `@elastic/eui-theme-borealis@8.1.0`). This changes a lot of design tokens and icon names.
  - `Next.js` from 15 to 16
  - Pydantic forms from 3.* to 4.*. This changes the shape of the form payload: it now submits all properties in a form definition to the backend, including ones with no default or `null` as a default. These attributes were previously silently dropped. To restore the previous behavior, set the new optional `pydanticFormsLegacyNullHandling` property on `OrchestratorConfig` to `true`. It defaults to `false` and is passed to pydantic-forms as its `legacyNullHandling` toggle.
  
  React is still pinned to 18.* until ElasticUI supports React 19

### Patch Changes

- 69e493c: 247 Make contains default operator for filters, remove duplicated code

## 9.0.1

### Patch Changes

- bfc177e: 207 Fix tooltip width that caused infinite scrolling when text is too long
- 71837a2: Show retry user in step header when the user is different from before
- 828ec0a: Reload data from the settings page when re-opening the page or changing settings tabs
- 286dd1e: Show messages in the Actions pulldown if there are no tasks, or no modify or terminate workflows.
- db198fa: Update workflow guide endpoint URL to match orchestrator-core, now that the workflow user guides feature is served directly by orchestrator-core (requires orchestrator-core >= 5.5.0) instead of the surf app.

## 9.0.0

### Major Changes

- c175742: Introduces new search on the subscription list page. The search now offers filtering and searching with an optional embedding to support semantic search.

  Breaking changes: `WfoSearchPocPage`, `PATH_SUBSCRIPTIONS_BETA`, the GraphQL based `WfoSubscriptionsList` component and the `mapGraphQlSubscriptionsResultToSubscriptionListItems`/`mapGraphQlSubscriptionsResultToPageInfo` mappers are removed. `SubscriptionListItem` no longer has a `customerId` field. Links to the subscriptions list page should use the `activeTab`, `queryString` and `filterString` (CEL) URL parameters; `sortBy`, `page` and `pageSize` are no longer read.

### Minor Changes

- 2013c19: `WfoLatestActiveSubscriptionsSummaryCard` and `WfoLatestOutOfSyncSubscriptionSummaryCard` now fetch their data through the search endpoint with an Elasticsearch filter instead of the GraphQL subscriptions summary query, so their counts match the subscriptions list page they link to. Adds `getSubscriptionSummarySearchPayload` and `mapSubscriptionSearchResultToSummaryCardListItem` for building similar cards.

  Removed: the `useGetSubscriptionSummaryListQuery` hook with its `subscriptionListSummaryQuery` document and `SubscriptionListSummaryResponse` type, the `SubscriptionSummary` type, the `mapSubscriptionSummaryToSummaryCardListItem` mapper, and the `subscriptionsListSummaryQueryVariables` / `outOfSyncSubscriptionsListSummaryQueryVariables` query variables.

### Patch Changes

- f2d84a5: 210 Don't allow empty values in value editor to set the debounce timer for search page
- 2a69be5: Show an error in search page or the filter builder in case of a backend error message

## 8.9.3

### Patch Changes

- 6728684: 239 Fix layout issues with modal. Fix inline note edit inside modal.
- 6dc59e1: 221 Show Load More button even if cursor is null
- 9443cc8: 240 Update CSS of Pydantic form labels to blue font and bigger size
- 33a8fa4: 210 Add submit with return key search page + add debouncer on input

## 8.9.2

### Patch Changes

- 3a6339f: 223 Tweak spacing of columns in table settings modal
- 2719ec4: Disables list component.

## 8.9.1

### Patch Changes

- 0e5b816: Fix query and filter not being applied in certain cases

## 8.9.0

### Minor Changes

- 906e6c2: Exports getActionItemsByTarget function

### Patch Changes

- 837abaf: 212 Add explanation for the subscriptions search page
- e4de79c: Define and use ProductLifecycle enum in accordance with backend

## 8.8.2

### Patch Changes

- a5f84aa: Add an "Advanced nested search" toggle to the search table settings. When disabled, the filter builder's field selector hides all fully qualified (dotted) paths from the autocomplete suggestions (e.g. subscription.ip_peer_group_block.peer_type) and only offers plain field names (e.g. peer_type); the prefilled field options are unaffected. The setting is persisted with the other table settings and defaults to enabled.
- 83c03da: Adjust publish to npm action
- 83c03da: Align WfoProductInformationWithLink
- cf7a86d: Fixes multicheckbox form element matching and clientside validation
- f59faaa: Apply the configured number of rows on the beta subscriptions search page: the stored setting is applied on page load, changing it in the table settings modal restarts the search with the new size, and each "Load more" then fetches that many rows (up to the backend maximum of 100) instead of always 15
- 0695e03: Show skeleton rows in WfoStructuredSearchTable (search POC page) for longer running searches. A search that is still loading after a short delay replaces the current results with skeleton rows matching the configured number of rows from the table settings; fast searches keep the current results with only the loading line.
- 1a0c61f: Cap the height of the column visibility list in the table settings modal so tables with many columns scroll inside the modal instead of growing it beyond the screen. A shadow at the bottom edge of the list, shown only while there are more rows below, hints that the list scrolls

## 8.8.1

### Patch Changes

- 074dce3: Adjust publish to npm action
- e6a276d: 176 Fix styling issues with worfklow guide panel- #2673
- 8bc73e4: Fix the workflow guide panel button sliding under the sticky timeline when the page is scrolled to the end on shorter viewports: its fixed minimum height could exceed the available viewport space, so the sticky bottom clamp pushed its top out of view. The minimum height is now capped by the same space the maximum height already uses

## 8.8.0

### Minor Changes

- 1ef8034: Adds toggle to show/hide validate tasks on subscription details processes tab

### Patch Changes

- 3b413e5: PR-2677: Change hardcoded colors WfoSearch to theme colors
- b84f608: add notes column to task list page
- b8aaed7: Fix scheduled task create/delete requests to use the canonical /api/schedules/ endpoint with a trailing slash, avoiding unnecessary HTTP redirects
- 67e77eb: 205 Add toggle to show match details for rows in search page. With the toggle off, a row's match details are revealed while hovering the row, without the flickering that occurred when the cursor sat on the row edge
- 2558ed2: Fix the note column on the workflows and tasks lists keeping the previous page's note when paginating to a row without a note. EuiInlineEditText only follows its value prop while the value is truthy, so empty notes are now passed as the invisible character, the same way the subscription note edits already do

## 8.7.3

### Patch Changes

- f88e3ef: Bug fixes for subscription search

## 8.7.2

### Patch Changes

- a5ce17a: Minor comment improvements
- af9eaf6: Fixes subscription search has component and range filters

## 8.7.1

### Patch Changes

- 64ec9c8: Handles summaryForm translation client side
- da99ddd: Adds missing NL translations

## 8.7.0

### Minor Changes

- f19e786: Add wfoCron field for entering crontab field in forms

### Patch Changes

- 8fa9a49: Filter builder: focus moves to the value editor after selecting a field, operator and value are preserved across field changes, and operators restored from a CEL filter string are no longer rewritten to the field's default operator. Enter in a value editor or in the filter textarea applies the filter like the Apply button; Shift+Enter inserts a newline in the textarea
- be89cdd: Filter out control column in table and move duplicated code to utils

## 8.6.0

### Minor Changes

- 2447ecc: 163: Replace the crosses with a trash icon, move the AND/OR toggle between the two search rules, fix the scrollbar in textarea

## 8.5.0

### Minor Changes

- 3a19051: 171 Add workflow user guides to forms and worflow steps list page

### Patch Changes

- 3518b34: Show error toast on tasks that return 412 error code
- 10bec09: Add active tab component to filter on subscription statuses search poc page

## 8.4.5

### Patch Changes

- f668ff0: Updates to latest pydantic-forms version

## 8.4.4

### Patch Changes

- 11f00ba: Fix product state filter not working correctly for non-active products

## 8.4.3

### Patch Changes

- 9b6ba2c: Updates to latest pydantic-forms version

## 8.4.2

### Patch Changes

- bc5b080: Downgrades eleastic eui peer dependency

## 8.4.1

### Patch Changes

- 1858b76: Hides codeview selector for stepforms

## 8.4.0

### Minor Changes

- e5de245: Removed the Agent page feature as this will be pivoted to a different client
- 07e322c: Update dependencies to latest non-breaking changes

### Patch Changes

- b3afb03: Fix stepForm bug. Fix linting error.
- 6dc24b7: Added tooltip on expand row to detail view icon in wfotable and added EUI highlighting
  Changed colour of subscription delta to grey (textdisabled)
  Hide the expand icon next to status badge in metadata/products
  By default show type and status in metadata/products

## 8.3.0

### Minor Changes

- 4fac1f8: 140 Add react node to WfoTitleWithWebsocketBadge

## 8.2.0

### Minor Changes

- 1c8d848: Export const for callout colors

### Patch Changes

- ecaa4d2: Track workflow status from action menu to prevent a double workflow run
- 5cb7c21: 2637 Show workflow changes (subscription delta) in workflow list page

## 8.1.1

### Patch Changes

- dc7bddb: Updates npm dependencies

## 8.1.0

### Minor Changes

- 16e1ab1: Added 'note' field to graphql queries and a WfoInlineEdit field to multiple places. **NOTE** Requires PATCH /processes/{process_id} endpoint in WFO backend
- fdb4364: Makes product metadata status and descriptio editable

### Patch Changes

- 7c4b366: Updates compatability matrix

## 8.0.0

### Major Changes

- 70ef6eb: Updates to verion pydantic-forms-ui 2.\*. Adds override step header and step details option.

## 7.7.0

### Minor Changes

- d40df81: Add overridable components to Step entries
- ef68a85: Change RTK streamMessages to be re-usable with other websocket endpoints
- 2d7ff7a: Change Schedule Task Form to use form data from backend when backend version is 5.0.0a7 or higher

### Patch Changes

- 2b0cdf5: Add direct link to latest validate workflow in SubscriptionDetail (#2490)

## 7.6.0

### Minor Changes

- 57220a3: Add event-driven agent plan progress rendering and artifact-based query result fetching
- 490fdb2: Fix onChange behaviour for number field and update pydantic forms version.

### Patch Changes

- 0a0eb0f: Fix pipeline for installing NPM due to module 'promise-retry'
- 746e439: Fix compatibility badge being invisible, add check for alpha pre-releases
- e8c4e14: 118 Reorder action column and optimize width of columns
- cf1bd85: WfoClipboardCopy icon darker to improve visibility

## 7.5.1

### Patch Changes

- 74b893a: Submenu in submenu menu layout fix

## 7.5.0

### Minor Changes

- 4eb77d6: Updates npm dependencies

## 7.4.1

### Patch Changes

- 83904e8: Fixes datepicker field matching

## 7.4.0

### Minor Changes

- 70c36b5: Add start workflow filters to the library and refactor to read from OrchestratorConfigContext instead of prop drilling

## 7.3.1

### Patch Changes

- a092d98: Changes how colorMode state is passed up

## 7.3.0

### Minor Changes

- 67ce439: Adds create scheduled task form

## 7.2.1

### Patch Changes

- a976e7c: Update Elastic UI to v111.0.0
- a86e5fb: Fix resetting page index to 0 when reloading, add page index bounds guard

## 7.2.0

### Minor Changes

- 31f9ab1: Adds metadata scheduled tasks page

## 7.1.1

### Patch Changes

- cca7628: Updates pydantic-forms to version 1.0.1

## 7.1.0

### Minor Changes

- f47c7ba: Adds react-virtual and virualized WfoTable feature

## 7.0.1

### Patch Changes

- 4cdef68: 2361 Make it possible as prepend field to be cleared
- fe2e8d0: 2355 Enable Ctrl/Cmd + Arrows to control form pages
- bc36592: Add option to overwrite the retriever type in the FE
- 8e1cbd0: Change the processes search results to use the whole div

## 7.0.0

### Major Changes

- 87f9e22: Removes uniforms in favor of PydanticForms form handling library

### Patch Changes

- ba5bafc: Update to latest pydantic-forms version

## 6.8.0

### Minor Changes

- 1b94ebc: 2160 Add filter for create worklows combobox and override filters

## 6.7.8

### Patch Changes

- 81e8278: Updates to latest nextjs version in response to CVE CVE-2025-55182

## 6.7.7

### Patch Changes

- 5aa6612: Updates to latest version of pydantic forms

## 6.7.6

### Patch Changes

- 2125cee: 2246 Show 'Start task' button instead of 'Start workflow' for tasks + custom button texts and colors
- 077371e: Hot reloading attempt fix

## 6.7.5

### Patch Changes

- 738ff82: 2039 Callout component for pydantic-forms
- 12de731: 2256 Fix tooltip visible after clicking
- ce03410: Include css theme import for eui charts in components

## 6.7.4

### Patch Changes

- 76a20fb: Update pydantic-forms to 0.10.0

## 6.7.3

### Patch Changes

- 2220239: Added some changes for the loading of aggregations for the agent

## 6.7.2

### Patch Changes

- 7e81964: Switch to Trusted publishers

## 6.7.1

### Patch Changes

- d85e90e: Reverts toastMessages in subscription list actions

## 6.7.0

### Minor Changes

- 600e5c0: Detect if search and agent endpoints are available. Show a message showing how to setup the routes correctly if they are not available.

### Patch Changes

- 4fbc794: Updates to latest pydantic forms version. Fixes double onSuccess calls

## 6.6.1

### Patch Changes

- 91c8d8c: Updates to latest pydantic forms version

## 6.6.0

### Minor Changes

- e2f91b1: 2257 Show the minimum items in array field and min items number

### Patch Changes

- aa16445: 2213 Remove border, fix opacity for WfoReactSelect
- f9ca18f: Improves subscription list menu actions
- 9fc90c1: 2236 Added width parameter to note column

## 6.5.0

### Minor Changes

- 61c8550: Added tool calling chain component to agent and made it possible to export to CSV

## 6.4.0

### Minor Changes

- 59cab89: Adds WfoLogoSpinner to use as initial loading component

## 6.3.2

### Patch Changes

- ecd6594: Fixes starting tasks with pydantic forms component

## 6.3.1

### Patch Changes

- 53f510f: 2208 Add confirmation popup/dialog when navigating back or canceling form

## 6.3.0

### Minor Changes

- eb164ba: 2189 Add set in-sync to the subscription list page

### Patch Changes

- 0fbdf28: Fixes bug in Summaryfield
- fb3e48c: Adds pydantic forms feature toggle

## 6.2.1

### Patch Changes

- db5c529: Fixes monaco loader to version 1.5.0

## 6.2.0

### Minor Changes

- 06a3114: Use monaco-editor in WfoJsonCodeBlock

### Patch Changes

- 94955b0: 1951 Added link for workflow in toast

## 6.1.1

### Patch Changes

- ad4727a: Remove space trimming and special character removal from the searchbar.

## 6.1.0

### Minor Changes

- 8963f5c: Added toOptionalObjectProperty function, new compact pencil icon

## 6.0.0

### Major Changes

- 7408909: UI Components for the new search and agent page, integrating with the search/agent endpoints in the core package.

## 5.9.0

### Minor Changes

- e732016: Updates depencencies to latest minor versions

## 5.8.1

### Patch Changes

- dde87d4: Fixes removing values in WFOReactSelect element
- 2f54f2b: Updates to latest version of pydantic-forms

## 5.8.0

### Minor Changes

- 982df15: 2081 Add support for workflows with target Reconcile

## 5.7.1

### Patch Changes

- ae225ce: Updates to latest version of pydantic-forms-ui
- cd5436e: 2159 Fix labels for Endpoint description

## 5.7.0

### Minor Changes

- 3fab97c: Updates to latest pydantic forms version

### Patch Changes

- 370492a: Allows task to start with pydantic forms
- 38e73a8: Fix link to settings-overview documentation

## 5.6.1

### Patch Changes

- 9b9f2fa: Updates to latest version of pydantic forms

## 5.6.0

### Minor Changes

- bb0264e: Migrate WfoStepForm to pydantic forms

### Patch Changes

- 516239f: Applies errorStyle to pydantic forms root errors

## 5.5.3

### Patch Changes

- 19a7e45: Updates to pydantic form version 0.8.0

## 5.5.2

### Patch Changes

- 65c254d: Fix WfoSummary label styles
- b4c8635: added translation aostatus menu, and made re-try all tasks consistent
- 60f4ec4: Updates to latest version of pydantic forms

## 5.5.1

### Patch Changes

- 0c7ec24: Introduces some components for pydantic forms

## 5.5.0

### Minor Changes

- 5b2d095: Fix RenderFormErrors to not display 0, added some translations

## 5.4.0

### Minor Changes

- fb634ec: Improve Process Detail step timestamp using step started and completed datetime
- b338d31: Reflect RBAC rules from backend in GUI, requires minimum backend version of 4.2.0

### Patch Changes

- b604a46: Updates to latest version of pydantic forms
- 796d299: Fixes for pydanticforms integration

## 5.3.4

### Patch Changes

- b2479fe: Always allows submit button on pydantic-forms

## 5.3.3

### Patch Changes

- ca2460b: Updates to latest pydantic-form version

## 5.3.2

### Patch Changes

- 004fde2: 1935 Fixes style in WfoContentHeader. This makes the dropdown menu attached to the action button again
- 067ef6d: 1952 WfoTable: Resets page index to 0 when search query is updated. Always shows the current page in the pagination section, even when it is out of range.
- 77f941d: WfoArrayField, WfoObjectField, fix some import and types for the forms
- 6b927ef: Add new EUI colors to theme and SummaryFieldStyling

## 5.3.1

### Patch Changes

- cd00d6f: 1953 Fix - Process detail page: left align of subscription descriptions in the related subscriptions cell
- d7d4717: 2024 - Subscription Detail Page - action menu: opening linked subscriptions in a new tab

## 5.3.0

### Minor Changes

- e3add00: 2021 Add new note field attributes

## 5.2.4

### Patch Changes

- 4ef58e0: 1994 Adds classnames to the key and value cells to support style adjustments by the consumer

## 5.2.3

### Patch Changes

- c3e62c9: 2001 fix filter of summarycard

## 5.2.2

### Patch Changes

- 5fcb0c8: Fix regression in subscription delta

## 5.2.1

### Patch Changes

- 7d968b0: Updates pydantic-forms minimum version

## 5.2.0

### Minor Changes

- 7fa5828: SURF specific: Deprecate SubscriptionField and refactor it to use new REST endpoint with server-side filtering

### Patch Changes

- bbae7ad: Small improvements to forms

## 5.1.0

### Minor Changes

- f3f1417: removes conditional render option to edit description on wf/task metadata page
- 59c5109: Adds some fields to be used by workflows using pydantic forms

### Patch Changes

- c03d83a: Add Exclamation badge

## 5.0.0

### Major Changes

- 6b21307: Update target validation to isTask

### Minor Changes

- 0f648af: Adds some nullchecks that prevents the app from crashing on some errors
- 0cab7d9: 326 Adds dropdown to product blocks section on subscription detail page to select all items with a given product block name

### Patch Changes

- a500bac: Add product tag to workflow options query

## 4.2.0

### Minor Changes

- e799369: 1886 "Fix refresh affecting subscriptions search and in-sync button"

## 4.1.1

### Patch Changes

- e90725b: Fixes depency array bug that breaks the app

## 4.1.0

### Minor Changes

- a731291: Adds componentMatcher configuration option for pydantic forms
- 17330a1: Adds some components to export that were missing

## 4.0.1

### Patch Changes

- 3332386: Fixates elastic/eui version

## 4.0.0

### Major Changes

- 85509b5: Updates to latest npm packages versions. Updates to eslint 9

## 3.10.0

### Minor Changes

- 2ae5b18: Replace hardcoded query params with constants and enums

### Patch Changes

- 4cefe05: 1858 Fix layout issue with workflows on subscription detail page

## 3.9.1

### Patch Changes

- 3f64535: 1337 Move getWebSocket to utils.ts

## 3.9.0

### Minor Changes

- 5f8c712: 1210 Adds a badge with number of subscriptions not shown in the affected-subscriptions cell on the process list page

### Patch Changes

- adc70ef: Remove inUseByRelations field from query SubscriptionDropdownOptions

  To benefit from the query optimization in https://github.com/workfloworchestrator/orchestrator-core/pull/922

## 3.8.1

### Patch Changes

- e75d0e4: 1844 Adds isAllowed policy check to the start-stop-engine section

## 3.8.0

### Minor Changes

- 93d46aa: 1635 Adds extra parameter ("allFieldValues") to the override function to have all data available when overriding a specific cell value

### Patch Changes

- 6fdc33a: 1824 Fix for the thin gray line in the sidebar that went beyond settings.

## 3.7.0

### Minor Changes

- 8a51b24: Adds fileupload field

## 3.6.0

### Minor Changes

- 21c2886: 1825 Update WfoDragHandler, make WfoTable 100% width
- 5f16a2e: 1821 Update WfoSidebar, add toOptionalArrayEntries

## 3.5.2

### Patch Changes

- 7040598: Readds testid to textarea field
- 167bea6: 1751 - Makes width of the inline note edit field flexible

## 3.5.1

### Patch Changes

- 0cb0521: Updates required peer dependencies to NextJs 14.2.25 (CVE-2025-29927)
- dbb2468: Add: time interval 15 min on time picker

## 3.5.0

### Minor Changes

- 267ad99: Introduces pydantic forms module to handle some workflows

### Patch Changes

- 34a3044: 1778 Improve re-render summary cards on dashboard page with many changes in backend
- 2dd877d: 1726 Fix column width dragger visible on top of items covering the table header

## 3.4.2

### Patch Changes

- 00038a1: Fix for grouped table width

## 3.4.1

### Patch Changes

- 0a6d086: 1758 Show error badge in navigation header when versions of frontend and backend are incompatible.
- 985eed8: 1749 Set a minHeight for EuiPageTemplate section
- e570801: 1707 Improve resizing of table columns

## 3.4.0

### Minor Changes

- 2389b16: 808 - Support for metadata description modify - requires orchestrator core 2.10.0

## 3.3.3

### Patch Changes

- 62d16da: 1709 Replace default icons with SURF icons

## 3.3.2

### Patch Changes

- 59230ea: inline edit for description of metadata pages

## 3.3.1

### Patch Changes

- 56bdc1d: 1705 Added prop for custom icon summary card

## 3.3.0

### Minor Changes

- 0476c1d: Adds an asteriks to every single word search
- 937c8d6: Adds customer description edit forms
- 1bb8c3c: Added support for displaying software versions in hamburger menu

## 3.2.0

### Minor Changes

- 2175530: 1704 - Adjustments to assist in overriding the standard menu items: Using more descriptive id values. Adds reusable divider menu item

## 3.1.1

### Patch Changes

- e838f80: 330 Making timeline in process detail pages sticky to the top of the screen. Introduces a useContentRef hook to refer to the scrollable content div in the pagetemplate

## 3.1.0

### Minor Changes

- 98c1716: Fix notes not updating when changing pages, fix cancel button resetting note to older value
- c19dacd: 1662 Make the navbar fixed when scrolling and notify user for failing websocket there.

## 3.0.3

### Patch Changes

- bba111c: Add missing subscription id to start process form

## 3.0.2

### Patch Changes

- a4492fd: Fix 400 error in create lir prefix form
- 4baeff5: 1509 Remove toast for failed websocket connection that covers the next and back buttons in the forms.

## 3.0.1

### Patch Changes

- 4bd9869: 1146 Allow workflow to start with additional prefilled variables - LIR prefixes page

## 3.0.0

### Major Changes

- f6315dd: 1479:
  - csvDownload (Breaking change): Changed the parameters of initiateCsvFileDownload for directly exporting data to CSV.
  - GroupedTable: The table has a small header with a button "Collapse / Expand", this can now be overridden.
  - Introduced a utility type to help ensuring that all the props of an object will be of type "string". Typically useful for the csvDownload functionality

  Changes to be made by the consumer of the library:
  The function `initiateCsvFileDownload` now requires 3 parameters instead of 2. The new parameter is `keyOrder` and is an array of strings representing the desired order of the columns in the CSV file. See example below for the placement.

  Before:

  ```javascript
  initiateCsvFileDownload(data, fileName);
  ```

  After:

  ```javascript
  initiateCsvFileDownload(data, keyOrder, fileName);
  ```

### Patch Changes

- 19d1d88: Enables prefilling of prefixes
- bbf8983: 1623 Changes the colors of the WfoInsyncIcon to make the no-in-sync state more prominent
- eb45e6b: 289 Metadata page: making related product blocks, resource types and product tags badges clickable. It will update the search query to show that specific item.

## 2.15.0

### Minor Changes

- c7eaf69: 1620 Add subscriptionPath option for WfoRelatedSubscriptions, WfoSubscriptionDetailTree

### Patch Changes

- 79d9133: 1569 Some non-functional tweaks on the table components: Adds classNames and adds a Fragment component in a mapper function
- 2cab3b2: Add summary field to Object field type in AutoFieldLoader

## 2.14.1

### Patch Changes

- 7f972a1: Fixes calling getFirstUuidPart with null value
- 86b504f: Feat: refactor IPPREFIX table #2143

## 2.14.0

### Minor Changes

- 0172be2: Adds resizable table columns

## 2.13.0

### Minor Changes

- 195a951: 692 Adds WfoErrorMonitoringProvider for tracing purposes. It exposes 2 methods via the useWfoErrorMonitoring hook. These reporting functions are used within the component library. To start using it, the WfoErrorMonitoringProvider needs to be added to the \_app.tsx and the errorMonitoringHandler needs to be implemented.

### Patch Changes

- 95de1e8: 1552 Remove last line of workflow timeline card

## 2.12.0

### Minor Changes

- 6e4d726: 1560 Table Header: for narrow columns, moving the sort icons as much as possible to the right
- cd0d38f: 1556 Adds inline note editing for the subscription list page

### Patch Changes

- cdb9c83: 1530 Navigate to task list page when clicking on the tasks count icon
- 87540ac: 1577 Fixes uncheckable checkbox (only the label was clickable)
- c592740: 1536 Hides inUseByIds in the list of product block instance values
- 88a9db4: 1561 Fixes double copy icon in subscription detail page at the in-use-by-subscriptions section
- d39017a: Fix WfoInlineNoteEdit showing cached value from the previous page on the next one
- a442a0b: new column width and customer fullname hidden

## 2.11.1

### Patch Changes

- 56e2537: Fixes rights issue in github action
- b7fe3ee: Adds github action permission to publish with provenance

## 2.11.0

### Minor Changes

- 85fca33: Adds npm provenance flag

### Patch Changes

- 59389ea: Removes limit on related workflows on subscription detail page

## 2.10.1

### Patch Changes

- 4a1ef5b: Adds pre-wrap style to value display fieldds

## 2.10.0

### Minor Changes

- e198ef6: 1528 Add tooltip to WfoInlineText edit, fix bug showing empty tooltip
- 4adc510: Adds table view to workflow steps

## 2.9.1

### Patch Changes

- fc4a7c5: Fixes too many productblock values being hidden

## 2.9.0

### Minor Changes

- fc8002a: 1503 Makes disabled action menu items expandable to list all subscriptions preventing this action to be available

### Patch Changes

- beca81e: Fixes possible error in suspend step
- 9d1881f: 1504 Resolves task names and workflow names into the description text from the metadata endpoint, making the titles more human-readable
- e8c65bf: update to translation file
- 4bf976f: Fixes showing empty product block values where they should not be

## 2.8.4

### Patch Changes

- be6bf70: added extra Dutch translation term and fix workflowsteps translation
- 3bfe651: Updates npm packages to latest versions
- 490da42: 1490 Remove last border of a product block key value item

## 2.8.3

### Patch Changes

- 85f1514: Added new icons - WfoActualWork, WfoMalfunction, WfoPlannedWork

## 2.8.2

### Patch Changes

- 056ba69: 1402 Adds context menu to be used in the table. It exposes a callback that is triggered when the menu opens (for optionally triggering a REST call to populate the menu)

## 2.8.1

### Patch Changes

- d119e38: 1404 Allows WfoFilterTabs to accept append property that is passed on to EuiTab component
- 3d1ebbe: 1419 Update product block detail color to match list item color.
- f6a31a6: Fix: Empty value dropdown override
- 038989c: 1451 Disables the subscription delta button when the process is running

## 2.8.0

### Minor Changes

- 846a884: Updates npm dependency minor versions

## 2.7.1

### Patch Changes

- 2da7671: Fix: Add onchange on the useEffect state in order to set the default

## 2.7.0

### Minor Changes

- b293024: Adds flags to disable RTK cache in development

### Patch Changes

- f00a7d1: 1494 Introduces refs to fix the useEffect rerender loop
- aa24057: 735 - WfoSearch: Triggers onUpdateQueryString when field is erased. Adds queryIsValid prop to mark the validity of the query.
- 6bcfd14: 1398 - Adds a generic way of serializing objects when exporting CSV files

## 2.6.0

### Minor Changes

- 404ffe2: Shows empty values in productBlocks in detail mode

### Patch Changes

- 293c85c: 1440 Adjusted FieldValue type to include ReactNode for NMS

## 2.5.0

### Minor Changes

- 78e5223: Fixed buy that does not display Array in blocks
- 06ec6bc: Connects websocket regardless of what page you start on
- f0f5aed: 1440 Changes for the NMS service ports tab

### Patch Changes

- ac98ce6: Update tsv information modal

## 2.4.0

### Minor Changes

- ad83b95: Improves performace of subscription dropdown options

### Patch Changes

- ff6f520: 1377 Added copy button to UUID fields in tables

## 2.3.0

### Minor Changes

- 0efcf20: 315 - Making the sort icon always visible in cases of small table columns.
- 1b23a42: 459 Implements single click sorting in the table. Marks WfoSortButtons as deprecated.

## 2.2.0

### Minor Changes

- e228d98: Sorts grouped table groups
- d24efe6: 1381 Render mouseover tooltip for the new tables

### Patch Changes

- 60021b1: Fixes checkboxes without labels

## 2.1.1

### Patch Changes

- 648badb: 1423 Handles not_authenticated errors from graphql endpoints. Adds accessTokenExpiresAt and refreshTokenExpiresAt to WfoSession
- f5138d3: 1406 Added sorting for new tasks and workflow dropdowns
- 223888a: 1363 - Making the title use all space available. Moves the subtitle around to show above the children (action buttons) on small screens

## 2.1.0

### Minor Changes

- fb2cca8: 1376 Adds inline note edit component
- 93e1926: 1363 Consistent header spacings on all pages
- 72007aa: 1395 Fixes sorting in the related subscriptions table

### Patch Changes

- 851eb96: 1393 Fix workflow dropdown not refreshed after subscription is set in sync

## 2.0.0

### Major Changes

- 7991a97: 1384 - (Breaking change) - Replaces WfoBasicTable and WfoTableWithFilter with WfoTable and WfoAdvancedTable. Both have slightly different interfaces compared with the previous components

### Minor Changes

- ca01308: Refactor WfoSubscriptionGeneral, use WfoSubscriptionDetailSection in forms
- 0041a7c: 699, 1370 - Fix and update product block view

### Patch Changes

- 94ed80b: "649 Fixed a bug where details were shown based on index instead of unique id of a PB
- 5ce3e1f: 1363 Fixes labels in table settings modal
- 0fe9ad5: 1363 Adds WfoMultilineCell and WfoTruncateCell
- 88c4181: 1378 Add sorting for subscription details workflows tab

## 1.38.2

### Patch Changes

- 414391f: Adjust start task combobox size, so it doesn't hide list items
- 7c6f8b2: Add enum for ids of subscription detail sections

## 1.38.1

### Patch Changes

- 702cbdf: Display orchestrator-ui-library version in header

## 1.38.0

### Minor Changes

- 6f8b708: Added WfoGraphqlErrorsMeta handler, added isLoading to WfoSubscriptionActions, using fragments in some graphql queries, changes required for #1320
- 1318c92: Added open support menu item to context menu
- e46972c: Adds onFocus websocket reconnection if connection is lost

## 1.37.1

### Patch Changes

- a95a3c7: Changed order of side menu to reflect the importance of the pages in a more logical order

## 1.37.0

### Minor Changes

- 4f91f82: Adds submenu higlighting
- 6601919: Adjust submenu hightlighting
- a25dc81: Improve error presentation for WfoTableWithFilter
- d9c18b9: Fixes removing the last item in a list in some cicrumstances

### Patch Changes

- 2501569: Fixed bug that always showed error on subscription list page, improved function for mapping errors
- 38f7135: 906 Uses isLoading instead of isFetching to render the no-results component. This keeps the table visible when browsing between pages of the paginated table
- 2c6d26d: added WfoIsAllowedToRender around the cache flush component
- 04b1ff7: Added invalidation to subscriptionId query, and loading state for setInSync button
- 60c8947: 1312 Reretrieves ports when the user goes through the same form multiple times. Retrieving on mount keeps the port list up to date.

## 1.36.1

### Patch Changes

- f7571b1: 822 Removes debounce mechanism in the websocket logic

## 1.36.0

### Minor Changes

- 5663e2c: Fixes list item delete button

### Patch Changes

- ef5910a: Removes unavailable untagged port subscriptions from dropdown list
- eed3424: Fix console errors that show when both data and errors are present in wfoGraphqlRequestBaseQuery. Fix name of the function.
- c880f61: 1295 - Partial rollback of changes introduced in PR 1242. These changes broke the functionality to remove a list item
- d23fa2b: 1294 Rollback style-change in list fields
- b1fc20a: Fix no no product/subscription_id prefill when clicking on a workflow breadcrumb by adding query param to link

## 1.35.0

### Minor Changes

- 3a8ba59: Adds hamburger menu
- 86cbc9c: Adds celery worker status card to settings page

### Patch Changes

- be2a21d: Fixes typo in constant
- 8afc446: 1252 Fixes the copy icon in the key-value table
- 9be10f0: Removes show all option from pages that cant use it

## 1.34.0

### Minor Changes

- 6a098f6: WFO GraphQL base query that handles both errors and data returned

## 1.33.0

### Minor Changes

- bd05bd4: Makes productBlocks on service configuration tab scrollable

### Patch Changes

- a728dfe: 1168 Exposes toObjectWithSortedKeys util

## 1.32.0

### Minor Changes

- 06f97cc: Updates graphql seperator character
- cf75ff3: Keep uppercase letters if original text in breadcrumb is only uppercase

### Patch Changes

- 845dce4: Fix form label not visible in SummaryField and TimestampField
- 95862a2: Orders productsblocks in service configuration page better

## 1.31.0

### Minor Changes

- 8e2c77c: Updates graphql error code to match backend

## 1.30.3

### Patch Changes

- 679ae6c: Fix for vlan field not showing initial value on 2nd page on modify workflow

## 1.30.2

### Patch Changes

- fe3e991: Fixes websocket connection without authorization

## 1.30.1

### Patch Changes

- 6f308f9: Fix not logging out when token expires

## 1.30.0

### Minor Changes

- 231230c: Updates most packages to latest version

## 1.29.1

### Patch Changes

- deff75b: Workflow-list and Task-list pages: Keeps old data in table while refreshing data

## 1.29.0

### Minor Changes

- 80f18ae: Fixes npm audit messages
- 637f8ea: Adds websocket status badge to page title instead of header

## 1.28.0

### Minor Changes

- 3444973: added a new table for the nms chassis general tab

## 1.27.1

### Patch Changes

- 54b537c: Added productType to Workflow option used by LIR prefixes

## 1.27.0

### Minor Changes

- 0a3877d: Moves side menu toggle from header to breadcrumb
- bc65670: Orders product blocks in subcription detail tree
- 8f45591: Improves confirmation dialog on page leave
- cbfc034: Updates websocket messages to work with new format

## 1.26.0

### Minor Changes

- 3508ff8: Sort product block instance values by field name

### Patch Changes

- 257ef6e: Added number type to parseDate function

## 1.25.0

### Minor Changes

- 10e542e: Adds websockets responsiveness to process list and processDetails
- f225422: Resolves external subscription id and name in product block details
- 47a545b: Adds subscription info to modify workflow start page
- cd59329: Hides empty productBlock values in subscription detail

### Patch Changes

- 43bcc3c: Fixes table settings reset
- 02d39db: Fix pressing back not returning to the form page for submitted forms

## 1.24.0

### Minor Changes

- 83fb33d: Adds a reconnect option for the websocket
- ef169fc: 1108 Adds getEnvironmentVariables helper function that retrieves multiple environment variables and logs warnings in case variables do not exist
- e4e9b73: Adds better messages for some edge cases

### Patch Changes

- fda8911: Hides more product block items for productblocks outside the current subscription
- 54e6f9f: Fixed caching issue when switching from Create Node to create Corelink form caused 400 error

## 1.23.0

### Minor Changes

- 33240b6: Fixes websockets with authentication
- b94c618: Added customer with subscription query used by nms

### Patch Changes

- 9f18b7c: 1066 VlanField: Only allows to clear the value when the field is enabled

## 1.22.0

### Minor Changes

- f6dc4fb: Replaces subscriptionsWithFilter REST call with a graphQL query
- d48df6b: Exports WFoUserInputForm

### Patch Changes

- bcfe7de: 916 Exposes menuItemIsAllowed helper function
- 50e8f68: Fixes signOut modal showing in some cases
- 6a7264f: 1086 StartPage: Summary card with product counts ignores terminated instances
- aca21a5: 1085 Filters out current subscription from the related subscriptions list

## 1.21.0

### Minor Changes

- ae0d9a8: Removes some obsolete configuration
- 560cf74: Adds a different style if a productblock is outside the subscription boundary
- 5ee68fa: Signs user out when api calls fail because of expired token
- d4ac80a: Removed axios and react-query dependencies

### Patch Changes

- 13d7c6d: Fixes missing aria-labels on icons
- b9680b8: 626 Applies dark theme to form fields

## 1.20.0

### Minor Changes

- decb678: Removes obsolete configuration options

## 1.19.1

### Patch Changes

- e1811bc: revert username to old code solution

## 1.19.0

### Minor Changes

- 7dc5cf0: Moving axios form fields and fetches to RTK

### Patch Changes

- 213fb25: Uses preferred_username to filter for my-workflows
- 71fa3bd: 1055 Making OAuth Scopes configurable via Environment Variables

## 1.18.0

### Minor Changes

- b8cf381: 626 Tweaks dark theme on detail pages and the settings page

### Patch Changes

- 3888ea9: Adjustment to placeholder translations

## 1.17.0

### Minor Changes

- 8a32409: 626 - Introduces basic styles to be reused. Updates useWithOrchestratorTheme hook to accept the whole theme object. Applies dark theme for Page Templates, Start page and pages with a filterable table.

## 1.16.0

### Minor Changes

- ed6d5c7: Fixes tooltip message on vlan field

### Patch Changes

- 5301916: Added trash icon

## 1.15.0

### Minor Changes

- a8c625e: Added workflow information link and env vars for it

## 1.14.2

### Patch Changes

- 06377ba: Adds prettier output for the "In-use by subscription(s)" on product blocks on subscription details
- df57566: 799 Exports SummaryCard components and its related subcomponents and types

## 1.14.1

### Patch Changes

- d835c16: add retry for processes in waiting state - added new icon to be used …

## 1.14.0

### Minor Changes

- 5b9d042: Moved form wizards to RTK

## 1.13.2

### Patch Changes

- 43be47b: 565 Added a new summary card listing the 5 latest workflows for the user that is logged in
- 8b6e73d: 879 Makes SummaryCards on the start page overridable

## 1.13.1

### Patch Changes

- 63ee9c0: 863 Adds title for traceback section on workflow detail page

## 1.13.0

### Minor Changes

- 12d72f9: Ads feature toggles to configuration

### Patch Changes

- abd239c: filter workflows on target
- 72ee276: 863 Adds Traceback on process detail page

## 1.12.0

### Minor Changes

- a95a6dc: Updates what the websocket interface is listening to

## 1.11.0

### Minor Changes

- 38b0c66: 333 - Adds override option for General tab on the SubscriptionDetail page and adds Customer descriptions field

### Patch Changes

- 9eca836: 983 Improvements in exporting data from the metadata pages
- df1a9b6: Hide filter option on related subscriptions table

## 1.10.0

### Minor Changes

- 04ef921: Deprecate apiclient version of UserInputFormWizard

## 1.9.0

### Minor Changes

- a9f3806: Improves sideBar navigation

## 1.8.0

### Minor Changes

- 752b3fd: 102 Adds context provider and hook to override values in subscription detail product blocks

## 1.7.0

### Minor Changes

- d61106d: Release of the metadata task page

## 1.6.2

### Patch Changes

- 0bf6f82: New metadata taskpage with rtk

## 1.6.1

### Patch Changes

- 3cfd9f5: Fixes error in exported values
- 5807458: 332 Subscription detail page: hides metadata section when there is no data available

## 1.6.0

### Minor Changes

- bf4698e: 332 Adds subscription metadata to the subscription list page and subscription detail page

### Patch Changes

- e3874e0: Changed overlay icon colour of skipped step in workflow/task
  Badge style to product name column in metadata table products
  Some features owner subscription presentation & hide pb-sub-instance-id
  Changed default table row settings
- 29c6459: Added external link icon

## 1.5.0

### Minor Changes

- 9662041: 638 Moves SURF specific form fields to deprecated folder
- c122786: Adds README files to be displayed on NPM. Adds Apache 2.0 license.

### Patch Changes

- 78a0b55: 812 Fixed object mapping from products rest call
- 1b3a9f0: Allows sending null as a value when removing existing values
- 9cf620e: 919 Fix port dropdown after changing the node in a Create Service Port workflow
- c5c73da: Added isDisabled prop to WfoDropdownButton, small styles adjustment for keyColumn

## 1.4.0.

### Minor Changes

- 62b356f: Moves product blocks graphql query to RTK client
- 0e5c8f3: Moves subscriptionList query to RTK client
- 92ce67b: Moves subscriptionDetail to RTK client
- 3f68b52: Moves subscriptions dropdown options to RTK client
- d7b1ce2: Moves products and productsSummary to RTK client
- 0b4da83: Moves resourceTypes metadata query to RTK client
- 6ee952f: Moves relatedSubscriptions RTK client
- af1c86b: Moves processList summary queries to RTK client
- 70efdf5: Moves getting startOptions to RTK client
- 0d10af8: MOves get metadata workflows to RTK client

## 1.3.1

### Patch Changes

- 043b943: Moves processSteps query to RTK client
- b511e4a: Fixes bug that occurs in some create workflows

## 1.3.0

### Minor Changes

- 1ab3e59: Adds set in sync action to subscription detail page

## 1.2.0

### Minor Changes

- 857b6de: Added option to override the baseQuery with custom baseQuery in RTK client

## 1.1.0

### Minor Changes

- 2d0c99c: 840 Updates policy resources

## 1.0.0

### Major Changes

- 507399b: R1 Release

## 0.13.1

### Patch Changes

- 9155f40: Added isDisabled prop to WfoSubmitModal

## 0.13.0

### Minor Changes

- 89835a4: 702 - Moves processDetail to rtkquery

### Patch Changes

- e56c142: 760 remove duplicate product tags on metadata workflow page

## 0.12.0

### Minor Changes

- 5efb8b0: #821 Reverted FORMS_ENPOINT string, removed cimStartForm, added new string utils
  #833 Small change to useQueryWithFetch for the default sending level

## 0.11.1

### Patch Changes

- e83d9aa: new summary card out-of-sync subscriptions
- 7ff8936: Applies policies in several components

## 0.11.0

### Minor Changes

- 6332355: Adds dark theme behind feature toggle
- e808db4: Add a websocket that can be called to clear cache

### Patch Changes

- c3da8a6: add customer abbrev to customer drop down string in form field
- 05c9acc: add status and insync badge to subscription detail page

## 0.10.0

### Minor Changes

- 18da717: 460 Introduces a usePolicy hook to help with conditionally rendering of components. The useWfoSession hook can be used to identify the user

## 0.9.1

### Patch Changes

- 1578b99: NPM Audit fix for IP package

## 0.9.0

### Minor Changes

- 8675375: Fixes a SelectField bug
- c8c6e10: Update npm dependency versions

### Patch Changes

- 4bee6a1: Fixes crashes caused by uniforms connectField function
- 56d5e6e: Trigger the changesets action

## 0.8.1

### Patch Changes

- 5224527: 721: Fix customer select not being disabled
- 16f32ad: 651: Fix incorrect port select options
- 84a75b7: Change service port select label when root subscription instance has title

## 0.8.0

### Minor Changes

- 8eded72: Required for issue 573 Add restart open relate

### Patch Changes

- 534ecf4: 685: Fix form reloading and resetting inputs

## 0.7.0

### Minor Changes

- 5d20aec: Adds accesToken to RTK Query clients

## 0.6.0

### Minor Changes

- d44c55c: Fix ProcessDetailQuery by removing form subfields
  - !WARNING: this version requires backend version 2.1.0.
    - It changes the graphql processes.page.form to a JSON type, so there are no subfields to request and will respond with an error.

## 0.5.2

### Patch Changes

- e88410d: Update form fields to remove 'organisation' naming
- 2310074: 723: Fix SummaryField .includes is not a function

## 0.5.1

### Patch Changes

- dac8fb2: update date presentation and move getDate to utils
- e3b847a: Adds error boundary at the top level of the app
- 926d47b: Table enhancements: Introduces a loading-placeholder and a no-data-placeholder. Prevents showing previous page results while loading new data.

## 0.5.0

### Minor Changes

- 267a753: Adding RTK and RTK Query for some endpoints and store data

## 0.4.0

### Minor Changes

- cdc668f: 544 - Export functionality for the tables

### Patch Changes

- e8af27c: Process table - each column width in absolute or %
- e9af205: change order tabs sub-detail-page
- 996fc9f: added border radius to wfo tree and empty PB card placeholder
- 41e0cc9: added copyright to sidebar

## 0.3.1

### Patch Changes

- d824a58: fix uuid in breadcrumb
- cb3142a: - expand the root product block card by default
  - change tree icon of root product block
  - open other subscription detail page opens in new tab
  - use title of root product block in tree like the other product blocks
- e6aaef7: 598 Fixes invisible email in step list

## 0.3.0

### Minor Changes

- ef5eace: Updates all major dependencies including Typescript to version 5 and NextJS to version 14

## 0.2.7

### Patch Changes

- ce48846: Updates linting rules to ban all console statements except console.error()

## 0.2.6

### Patch Changes

- 6597ac1: Test release after adding absolute imports (issue 414)

## 0.2.5

### Patch Changes

- 6d680f6: Test release before adding absolute imports (issue 414)

## 0.2.4

### Patch Changes

- 38d1229: Fixed handling navigation for pages with sidebar submenu items

## 0.2.3

### Patch Changes

- 577825a: Adds title to process list page

## 0.2.2

### Patch Changes

- f49382c: Updates metadata pages and adds initial version of process-list page

## 0.2.1

### Patch Changes

- 3533525: Updated TS-Config to improve developer experience

## 0.2.0

### Minor Changes

- 6c4cb21: Added translation setup and next-inl configuration. Translation strings are now available when using the useTranslations hook. For more on how to add translations refer to apps/wfo-ui/translations/README.md

## 0.1.2

### Patch Changes

- 0cef169: Splitted WFO in separate packages

## 0.1.1

### Patch Changes

- Converted tsconfig and eslint to standalone NPM package

## 0.1.0

### Minor Changes

- c597fc5: Switched to tsup build in turborepo
