# ADR-0010: Consumers override design tokens with plain CSS

- **Status:** Accepted
- **Date:** 2026-12-10

See [the records overview](../records.md) for what each status means and when it changes.

## Decisions

[ADR 0009](0009-design-system-css-modules-and-tokens.md) moves styling from the EUI theme to `--wfo-*` design
tokens. Parts built on tokens ignore the theme modifications that consumers pass to `EuiProvider`. Consumers need
another way to change the look.

A consumer writes one CSS file with only the tokens they change, and imports it after the library CSS. The file uses
the same selectors as the library, so the later import wins. See [the guide](../../guides/design-tokens.md).

- **Token names are public.** Renaming or removing a `--wfo-*` token needs a major version. Adding one does not.
- **No build tooling for consumers.** We do not export `scripts/build-tokens.mjs`. Style Dictionary stays a dev
  dependency.
- **Temporary conversion.** `mapThemeModificationsToTokenCss` turns theme modifications into starting CSS. It is
  deprecated from the start and removed in the first major version after EUI is gone.

Rejected: a build script for consumers. It adds Style Dictionary and a build step to every consumer, and gives two
ways to do one thing.

We give up: no warning for a misspelled token name, and dark values go in two selectors.

## Action items

- Accept or reject this ADR together with ADR 0009.
- Remove the conversion in the first major version after EUI is removed.

## Attendees
Arthur
Gert
Ruben
Sander
Tjeerd
Vlad
Wouter
