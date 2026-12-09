# ADR-0009: Design system with CSS modules and tokens

- **Status:** Proposed
- **Date:** 2026-12-07

See [the records overview](../records.md) for what each status means and when it changes.

## Decisions

The new start page has summary cards that you can drag, open and close. The existing way to style a
component is Emotion: a `styles.ts` next to the component, read through `useWithOrchestratorTheme`, on
top of Elastic UI (EUI). That way ties every part to EUI and to a runtime theme object. Sortable cards
and an accessible collapsible are also not available in EUI in the form we need.

We add a small design system next to the existing code, and we keep the existing code as it is:

- **Layers.** `src/tokens` → `src/ui` → `src/components` → `src/pages`. A layer imports only from the
  layers before it. An ESLint `no-restricted-imports` rule in `eslint.config.js` enforces this for
  `src/tokens` and `src/ui`: no app code (`@/components`, `@/pages`, `@/rtk`, `@/hooks`), no EUI, no
  Emotion, and no Next.js.
- **Styling.** Parts in `src/ui` (and new components built on them) use CSS modules
  (`Component.module.css`). They do not use `styles.ts` and Emotion. Existing components keep
  `styles.ts` + `useWithOrchestratorTheme` until they are rewritten.
- **Tokens.** Colors, space, radius, type and motion are design tokens in `src/tokens/source/*.json`
  (base, light and dark). `style-dictionary` builds them with `pnpm build:tokens` into CSS custom
  properties named `--wfo-*` (`src/tokens/generated/tokens.css`) and a typed TypeScript copy
  (`src/tokens/generated/tokens.ts`). Never edit the generated files by hand.
- **Naming.** Parts in `src/ui` use the `Wfo*` prefix, as in [ADR 0005](0005-component-naming.md).
  Status colors are named by meaning: `info`, `success`, `warning`, `danger` (`WfoStatusColor`).
- **Behaviour packages.** `@base-ui/react` gives unstyled, accessible behaviour (for example the
  collapsible). `@dnd-kit/core`, `@dnd-kit/sortable` and `@dnd-kit/utilities` give drag and drop with
  keyboard and screen-reader support. Both are headless, so the styling stays in our CSS modules.
- **Deprecation path.** Old parts that the new ones replace move to a `deprecated/` folder, stay
  exported, and get a `@deprecated` JSDoc tag. Old props (for example `headerStatus` and `headerBadge`
  on `WfoSummaryCard`) keep working and warn once in development. They are removed in a later major
  version.

## Action items

- The team accepts or rejects this ADR before the start page change merges.
- Decide if the Storybook token panel (`.storybook/tokenPanel`) stays in this change or moves to its
  own change.
- Plan which existing components move to the design system next.

## Attendees

To be filled in when the team discusses this ADR.
