---
"@orchestrator-ui/orchestrator-ui-components": minor
---

New design system part `WfoSeparator`, built on the Base UI Separator: a horizontal or vertical line with the props `orientation` and `className`. It has 16px of space around it; a class can change this by setting `--wfo-separator-margin` to a space token. The library uses it for every line that was an `EuiHorizontalRule`, so these are now a `div` with the role `separator` instead of an `hr`. The line takes its color from `--wfo-color-border-default`. If an app changes `borderBaseSubdued` only through `EuiProvider`, it must also set `--wfo-color-border-default`.
