---
"@orchestrator-ui/orchestrator-ui-components": minor
---

The subscription actions and the product status field use the design system popover, without `EuiPopover`

- Breaking: `WfoPopover` is removed. Use `WfoPopoverRoot`, `WfoPopoverTrigger` and `WfoPopoverPopup`. Pass your button as `render` to the trigger, without an `onClick` that opens the popover. `isPopoverOpen` and `closePopover` become `open` and `onOpenChange` on the root. There is no `isLoading`: render your own spinner in the popup.
- `WfoSubscriptionActions` and `WfoMetadataStatusField` keep their props. Their buttons are now a `WfoButton`, and the "Actions" button is outlined instead of tinted. Focus is no longer kept inside the popover, so Tab out of it closes it.
- Fix: every action in the subscription actions menu is highlighted on hover, not only "Set in Sync". The actions are now buttons, so they also work with the keyboard.
