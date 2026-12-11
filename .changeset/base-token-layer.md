---
"@orchestrator-ui/orchestrator-ui-components": minor
---

Base token layer: restyle the library with 4 values

- New public tokens `--wfo-base-color-primary`, `--wfo-base-space`, `--wfo-base-radius` and `--wfo-base-font-size`. The other tokens derive from them at runtime and a token you already override still wins. They work on `:root` only. See the guide "Customize design tokens".
- New Storybook story "Design tokens / Theme builder": try the 4 values, see contrast warnings, and copy the CSS.

**Nothing breaks.** Defaults look the same, except in dark mode: the primary color changes from `#61a2ff` to `#6aa0ea` and its hover from `#85b7ff` to `#89b4ee`.
