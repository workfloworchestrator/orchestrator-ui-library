# ADR-0011: Four base tokens that the other tokens derive from at runtime

- **Status:** Proposed
- **Date:** 2026-12-10

See [the records overview](../records.md) for what each status means and when it changes.

## Decisions

With [ADR 0010](0010-consumers-override-design-tokens-with-css.md) a consumer must find and set many tokens to
restyle the library. We add four public base tokens: primary color, space, radius and font size. See
[the guide](../../guides/design-tokens.md) for the tokens and their defaults.

- **Derived at runtime, in CSS.** `tokens.css` keeps `var()`, `calc()` and `color-mix()`, so an override of a base
  token needs no build step.
- **One primary color for both modes.** Dark mode mixes it with white. The default dark primary moves from `#61a2ff`
  to `#6aa0ea`.
- **Base tokens work on `:root` only.** A base token set on a child element changes nothing.

Rejected:

- Two primary colors (light and dark): every theme needs two values.
- Deriving at build time: the consumer would need our build (see ADR 0010).

We give up: the default dark primary changes a little, and scoped themes on a child element are not possible.

## Attendees

Vlad
