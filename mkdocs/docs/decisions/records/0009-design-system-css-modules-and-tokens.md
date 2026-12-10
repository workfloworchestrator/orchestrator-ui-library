# ADR-0009: Design system with CSS modules and tokens

- **Status:** Proposed
- **Date:** 2026-12-07

See [the records overview](../records.md) for what each status means and when it changes.

## Decisions

The new start page has summary cards that you can drag, open and close. Our Emotion styling (`styles.ts` and
`useWithOrchestratorTheme`) ties every part to Elastic UI (EUI) and a runtime theme object. EUI also has no sortable
cards or accessible collapsible in the form we need.

We add a small design system next to the existing code. Existing code stays as it is.

- **Layers.** `src/tokens` → `src/ui` → `src/components` → `src/pages`. A layer imports only from earlier layers.
  An ESLint `no-restricted-imports` rule enforces this for `src/tokens` and `src/ui`: no app code, EUI, Emotion or
  Next.js.
- **Styling.** `src/ui` and new components built on it use CSS modules. Existing components keep Emotion until they
  are rewritten.
- **Tokens.** Colors, space, radius, type and motion live in `src/tokens/source/*.json`. `pnpm build:tokens` builds
  them with Style Dictionary into `--wfo-*` CSS variables and a typed TypeScript copy. Never edit the generated files.
- **Naming.** Parts in `src/ui` use the `Wfo*` prefix ([ADR 0005](0005-component-naming.md)). Status colors are
  named by meaning: `info`, `success`, `warning`, `danger`.
- **Behaviour.** `@base-ui/react` and `@dnd-kit/*` give accessible, unstyled behaviour. Styling stays in our CSS
  modules.
- **Deprecation.** Replaced parts move to `deprecated/`, stay exported, and get `@deprecated`. Old props keep working
  and warn once in development. A later major version removes them.

## Action items

- Accept or reject this ADR before the start page change merges.
- Decide if the Storybook token panel stays in this change or gets its own.
- Plan which existing components move to the design system next.

## Attendees

To be filled in when the team discusses this ADR.
