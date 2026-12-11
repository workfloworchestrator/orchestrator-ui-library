# Customize design tokens

The library draws its look with `--wfo-*` CSS variables, called design tokens. You change the look of your app by
overriding them in one plain CSS file. You need no build step. The choice is recorded in
[ADR 0010](../decisions/records/0010-consumers-override-design-tokens-with-css.md).

## Base layer: change 4 values

Most restyling needs only 4 tokens. They are at the top of `tokens.css`, under the banner
`BASE: change these`. All other tokens derive from them at runtime, so one override restyles the whole library. The
choice is recorded in [ADR 0011](../decisions/records/0011-base-token-layer.md).

| Token | Default | What follows it |
| --- | --- | --- |
| `--wfo-base-color-primary` | `#0b64dd` | Primary button background and hover, and the focus ring. In dark mode the library mixes it with white, so it stays readable on a dark page. |
| `--wfo-base-space` | `8px` | Every `--wfo-space-*` step (`--wfo-space-100` is the base, `--wfo-space-200` is twice the base). |
| `--wfo-base-radius` | `8px` | `--wfo-radius-medium` is the base, `--wfo-radius-small` is half. `--wfo-radius-none` and `--wfo-radius-full` do not change. |
| `--wfo-base-font-size` | `1rem` | Every font size and line height. The font family and weights do not change. |

Example file, imported after the library CSS (see [Override a token](#override-a-token)):

```css
:root {
  --wfo-base-color-primary: #c01c28;
  --wfo-base-space: 4px;
  --wfo-base-radius: 0px;
  --wfo-base-font-size: 1.125rem;
}
```

Good to know:

- **Base tokens work on `:root` only.** Setting one on a child element, for example
  `.my-section { --wfo-base-space: 4px; }`, changes nothing there. To restyle one area, override the derived tokens on
  that element, for example `.my-section { --wfo-space-100: 4px; --wfo-color-action-primary-background: green; }`
  in a CSS module. Parts inside it use those values. Parts outside it do not change.
- **A wrong value gives no warning.** The browser ignores it, as with any token.
- **Dark mode derives from the primary color.** Overriding a derived token only in light mode (for example
  `--wfo-color-action-primary-background`) leaves dark mode on the base color. See [Dark mode](#dark-mode).
- **Set these yourself.** Links, danger and status colors, the hover tint, and the text color on a primary button keep
  their own values. If your primary color is light, set `--wfo-color-action-primary-text` to a dark color.
- **Check the contrast.** The text on a primary button and the primary color on the page need 4.5:1.

To try values and get the CSS, open the Storybook story **Design tokens / Theme builder**. It has 4 controls, a live
preview of the parts, a contrast warning per light and dark mode, and a "Copy CSS" button.

## Find the token names

All tokens are in `src/tokens/generated/tokens.css` inside the
`@orchestrator-ui/orchestrator-ui-components` package (`node_modules/@orchestrator-ui/orchestrator-ui-components/`).
Open this file to see every token, its default value, and the selectors for light and dark mode. The library applies
the same tokens at runtime from its own bundled CSS, so this file is only your reference list.

## Override a token

1. Create a CSS file, for example `styles/customtokens.css`. Set only the tokens you want to change:

    ```css
    :root {
      --wfo-color-action-primary-background: #c00;
    }
    ```

2. Import the file in `pages/_app.tsx`, **after** the library import:

    ```tsx
    import '../styles/customtokens.css';
    ```

The selectors are equal to the library's, so the import that comes last wins. All other tokens keep the library
values, also after a library upgrade that changes or adds tokens.

## Dark mode

Without a dark value, dark mode keeps the library value. To set a dark value, use both dark selectors of the library:

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-wfo-color-mode='light']) {
    --wfo-color-action-primary-background: #ff6666;
  }
}

:root[data-wfo-color-mode='dark'] {
  --wfo-color-action-primary-background: #ff6666;
}
```

The `@media` block applies when the OS is in dark mode, before the first paint. The `data-wfo-color-mode='dark'`
block applies when the app sets dark mode. If you leave out the `@media` block, users with an OS in dark mode can see
a short flash of the light value.

## Convert a custom theme (one time)

If you pass your own theme modifications to `EuiProvider modify`, parts built on tokens ignore them. Convert them
once to start your override file:

```tsx
import { mapThemeModificationsToTokenCss } from '@orchestrator-ui/orchestrator-ui-components';

console.log(mapThemeModificationsToTokenCss(yourThemeModifications));
```

Run this once in your app (for example, temporarily in `pages/_app.tsx`) and copy the output from the browser
console. Then remove the `console.log`. A plain Node script does not work, because the library bundle imports its
CSS. Edit the CSS file by hand from now on. The function only returns a string; it never writes to your file.

What the conversion does:

- It writes only values that differ from the library's `wfoThemeModifications`. Your result does not bring old EUI
  colors back for values you did not change. A value that equals the library's `wfoThemeModifications` counts as
  not changed, even when the token default is a different color.
- It writes dark values in both dark blocks.
- It lists related tokens to check in the header comment. For example, a changed primary button background can need
  a matching hover color and text color.
- It lists keys that differ but have no token, for example `breakpoint.m` or `colors.LIGHT.header`. It does not write
  them. EUI parts still get them through `EuiProvider modify`.

The function is deprecated. It is removed in the first major version after EUI is gone from the library.

## Contrast is your check

The conversion and the override file do not check contrast. Check your colors yourself: WCAG 2.2 AA, at least 4.5:1
for text.

## Token names are public

Renaming or removing a `--wfo-*` token is a breaking change. It needs a major version and an upgrade note. Adding a
token is not breaking.
