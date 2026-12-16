---
"@orchestrator-ui/orchestrator-ui-components": minor
---

The New subscription and New task buttons are built on Base UI, without EUI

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

**One change to check.** `StartComboBoxOption` has a new required field `id`: a stable key that is unique in the list, for example `${productId}:${workflowName}`. An app that builds these options itself must add it. The props of the start buttons did not change, and no token was removed or renamed.
