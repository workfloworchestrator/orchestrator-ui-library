# Orchestrator UI library

Shared language for the UI library that consumer apps (for example the example orchestrator UI and SURF) install from npm.

## Theming

**Design token**:
A named style value (color, space, radius, type, motion) that the library ships as a `--wfo-*` CSS variable.
_Avoid_: CSS variable, theme variable, BaseUI token

**Token source**:
The JSON files that define design tokens, one for base values and one per color mode.
_Avoid_: token config, token json

**Token override**:
A design token that a consumer gives a new value. A consumer lists only the tokens they change; all others keep the library value.
_Avoid_: custom token, theme modification

**Theme modifications**:
The EUI theme object (`wfoThemeModifications`) that a consumer passes to the EUI provider. It styles only the parts that still use EUI.
_Avoid_: theme overrides, custom theme

**Theme conversion**:
The one-time step that turns a consumer's theme modifications into token overrides. It exists only while the library still uses EUI.
_Avoid_: migration, theme migration

**Consumer**:
An app that installs the library from npm and can change its styling.
_Avoid_: client, user, host app
