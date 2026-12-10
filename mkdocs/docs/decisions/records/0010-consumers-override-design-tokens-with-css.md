# ADR-0010: Consumers override design tokens with plain CSS

- **Status:** Proposed
- **Date:** 2026-12-09

See [the records overview](../records.md) for what each status means and when it changes.

## Decisions

[ADR 0009](0009-design-system-css-modules-and-tokens.md) moves styling from the EUI theme to `--wfo-*` design
tokens. Today a consumer changes the look with a theme modifications object passed to `EuiProvider`. Parts built on
the tokens ignore that object, so consumers need a new way to change the look.

We considered shipping `scripts/build-tokens.mjs` so consumers build their own token JSON with Style Dictionary.
That makes Style Dictionary a runtime dependency of the library, adds a build step to every consumer and gives two
ways to do the same thing. We chose plain CSS instead:

- **Override file.** A consumer writes one CSS file with only the tokens they change, using the same selectors as
  the library: `:root` for base and light values, `:root[data-wfo-color-mode='dark']` and
  `@media (prefers-color-scheme: dark) { :root:not([data-wfo-color-mode='light']) }` for dark values. The consumer
  imports this file in `_app` after the library import. The selectors are equal, so the later import wins.
- **Token names are public.** Renaming or removing a `--wfo-*` token is a breaking change and needs a major version
  and an upgrade note. Adding a token is not breaking.
- **No build tooling for consumers.** The library does not export its token build script, and Style Dictionary
  stays a dev dependency.
- **Theme conversion is temporary.** While the library still uses EUI, it exports a deprecated function that turns
  a consumer's theme modifications into override CSS. A consumer uses it once to start the override file. It is
  removed in the first major version after EUI is gone from the library.

What we give up: there is no warning for a misspelled token name, and a consumer must repeat dark values in two
selectors (the conversion writes both).

## Action items

- The team accepts or rejects this ADR together with ADR 0009.
- Remove the theme conversion in the first major version after EUI is removed.

## Attendees

To be filled in when the team discusses this ADR.
