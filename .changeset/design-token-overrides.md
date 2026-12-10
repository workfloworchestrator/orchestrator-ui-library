---
"@orchestrator-ui/orchestrator-ui-components": minor
---

Override the `--wfo-*` design tokens with one plain CSS file

- Set only the tokens you want to change in your own CSS file, with the same selectors as the library (`:root`, `:root[data-wfo-color-mode='dark']` and the `prefers-color-scheme: dark` block). Import the file in `_app` after the library import. All other tokens keep the library values, also after an upgrade. See the new guide "Customize design tokens". The token names are in `src/tokens/generated/tokens.css` in the package. Renaming or removing a token is a breaking change from now on.
- New `mapThemeModificationsToTokenCss(themeModifications)` turns your EUI theme modifications into the starting CSS for that file. Use it once, then edit the file by hand. It writes only values that differ from `wfoThemeModifications`, and its header comment lists related tokens to check and keys that have no token. Type: `WfoThemeModifications`.
- `mapThemeModificationsToTokenCss` is deprecated from the start. It is removed after EUI is gone from the library. Keep passing your theme modifications to `EuiProvider` for the EUI parts.

**Nothing breaks.** Without an override file the app looks the same.
