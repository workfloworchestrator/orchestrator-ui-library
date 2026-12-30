---
name: coding-standards
description: Project coding standards for this repo. Invoke before writing or editing code, and consult when reviewing a diff, to enforce naming conventions (variables, functions, booleans, callbacks), no magic values, formatting, imports, component patterns and other house rules that go beyond ESLint/Prettier.
---

# Coding standards

Apply these rules when authoring new code or editing existing code in this repo. Treat them as hard rules unless the user explicitly waives one.

## Formatting and imports

Prettier enforces these (`.prettierrc`); write code that already matches:

- Single quotes, trailing commas everywhere, semicolons, 2-space indentation, lines up to 120 characters.
- Import order, enforced by `@trivago/prettier-plugin-sort-imports`, with a blank line between groups:
  1. `react` / `react-native`
  2. Third-party packages (`[a-zA-Z]`)
  3. Scoped packages (`@?\\w`)
  4. Path-aliased imports (`@/?\\w`)
  5. Relative imports (`[./]`)

Use the `@/` alias (it points to `src/`) to import from another area of the code; use a relative path within the same area:

```ts
import { WfoMagnifyingGlass } from '@/icons';
import { joinClassNames } from '@/utils/joinClassNames';

import { WfoHighlight } from '../WfoHighlight';
```

## Naming

### Prefixes and casing

- Library components: `Wfo` prefix (`WfoButton`, `WfoInlineCombobox`).
- Props types: the component name with a `Props` suffix (`WfoButtonProps`).
- Custom hooks: `use` prefix.
- Enums and types: PascalCase.
- Constants: UPPER_SNAKE_CASE (`SORTABLE_SETTLE_DURATION_MS`).

### Descriptive variable and function names

Name everything after the domain concept it represents. Do not use generic, short, or abbreviated names. A reader should know what a variable holds without looking at where it was assigned.

**No abbreviations or single letters:**

| Avoid                     | Use instead                     |
| ------------------------- | ------------------------------- |
| `kvp`                     | `keyValuePair`                  |
| `pb`                      | `productBlock`                  |
| `sub`, `wf`               | `subscription`, `workflow`      |
| `obj`, `res`, `val`, `el` | the name of what it actually is |
| `idx`, `i` (non-loop)     | `rowIndex`, `optionIndex`       |

**Avoid generic names when a specific one exists.** `item`, `data`, `value`, `list`, `result`, `object`, and `entry` are too vague on their own. Qualify them with the concept:

- `items` → `listItems`, `menuItems`
- `data` → `subscriptionData`, `processListData`
- `result` → `filteredOptions`, `sortedRows`

### Expand short callback parameters to meaningful names

In array methods (`.map`, `.filter`, `.find`, `.some`, `.every`, `.reduce`, `.forEach`, `.flatMap`, `.sort`) and similar higher-order callbacks, the parameter name MUST describe what the element represents. Single-letter abbreviations like `o`, `e`, `i`, `x`, `v`, `p` are not allowed even when the callback body is short.

Pick the name from the element's type or domain meaning, and keep it consistent with the collection's name: `options.filter((option) => …)`, `productBlocks.map((productBlock) => …)`, `subscriptions.find((subscription) => …)`.

**Bad**

```ts
getOptionsFromPathInfo(paths).filter((o) => !preferredValues.has(o.value));
listItems.map((i) => i.id);
subscriptions.find((s) => s.id === target);
fields.reduce((a, f) => a + f.width, 0);
```

**Good**

```ts
getOptionsFromPathInfo(paths).filter((option) => !preferredValues.has(option.value));
listItems.map((listItem) => listItem.id);
subscriptions.find((subscription) => subscription.id === target);
fields.reduce((total, field) => total + field.width, 0);
```

Exceptions:

- Conventional math/coordinate names (`x`, `y`, `z`) when the value truly is a coordinate.
- Established library conventions where the type itself is a single letter (e.g., a generic `<T>` parameter).

### Function names start with a verb

Use the verb that describes what the function does. The codebase uses these prefixes:

- `get*`: derive or look up a value (`getProductLifecycleStatus`)
- `map*`, `to*`, `transform*`: convert one shape to another (`mapGraphQlProcessListResultToPageInfo`, `toDate`)
- `format*`: produce display strings (`formatDate`)
- `render*`: return JSX inside a component (`renderOption`)
- `handle*`: event handlers defined in a component (`handleApplyFilter`)
- `on*`: callback props passed into a component (`onOptionSelect`, `onSearchChange`)

Name the object of the verb too: `removeListItem`, not `remove`; `restoreListItem`, not `restore`.

### Booleans

Booleans use `is`, `has`, `should`, or `show` prefixes: `isLoading`, `hasValue`, `shouldRefetch`, `showDetails`.

### Older code

Some older code still uses short or generic names. Don't copy them into new code. If you spot a violation in code you're already editing, fix it in the same edit. Don't open a separate cleanup pass for unrelated files.

## No magic values

Don't write a string or number with a domain meaning inline: operators, combinators, sort directions, statuses, search paths, column names, limits, durations.

**Search the repo every time, before you write such a value.** Search `src` for the value itself (`grep -rnE "'and'" src`) and for an enum or constant of the concept (`grep -rniE "(enum|const) \w*combinator" src`). Then:

1. If an enum or constant exists, use it. For example `QueryCombinator`, `QueryOperator` and `SortOrder` in `src/types`. Check that its value fits: `SortOrder.ASC` is `'ASC'`, not `'asc'`.
2. If a constant exists but is private to another file, move it to a file both can import instead of adding a second one.
3. If nothing exists, add a named constant: at the top of the file when only that file uses it, in a shared file when more do. Type it when it refers to keys of a type, so a typo is a compile error.

Existing inline values are no reason to add another one.

**Bad**

```ts
columns: ['name', 'nextRunTime'],
order_by: { element: 'schedule.next_run_time', direction: 'asc' },
filters: parseRuleGroupToFilters({ combinator: 'and', rules }),
```

**Good**

```ts
const SCHEDULE_NEXT_RUN_TIME_SEARCH_PATH = 'schedule.next_run_time';
const SCHEDULE_SUMMARY_COLUMNS: (keyof ScheduledTaskDefinition)[] = ['name', 'nextRunTime'];

columns: SCHEDULE_SUMMARY_COLUMNS,
order_by: { element: SCHEDULE_NEXT_RUN_TIME_SEARCH_PATH, direction: SortOrder.ASC },
filters: parseRuleGroupToFilters({ combinator: QueryCombinator.AND, rules }),
```

Exceptions:

- Values that explain themselves where they stand: `0`, `1`, `''`, `true`, an array index.
- Component props typed as a string union (`size="s"`), translation keys and CSS values.
- Expected values in tests: write them out, so a wrong constant makes the test fail.

## Components

- Function components with hooks; no class components. Type them with `FC<Props>` (ADR 0008), or use `forwardRef` when the component passes a ref on, like the parts in `src/ui`.
- Text comes from `useTranslations('namespace')` (next-intl). Add new keys to both `src/messages/en-GB.json` and `src/messages/nl-NL.json`. The design system parts in `src/ui` don't use next-intl: they take text by props.
- `useMemo` / `useCallback` for expensive computations and for references that must stay stable.
- Barrel exports via an `index.ts` in each directory.

### Keep logic out of JSX: use named functions

Props in JSX only reference names. Move event handlers and computed prop values into named functions:

- An event handler with a condition or more than one statement becomes a `handle*` function in the component.
- A prop value with a condition, a spread or a built object (data attributes, style objects) becomes a named function: at module level when it only uses its arguments, inside the component when it uses props or state. A single value derived from props or state can be a named constant instead (`const isDisabled = disabled || isLoading;`).
- For boolean data and ARIA attributes, use `toDataFlag` and `toAriaFlag` from `src/utils/attributeFlags.ts`.
- A plain value, a single call without logic, or a reference to a function can stay inline. So can conditional rendering of children (`{isOpen && <WfoPopoverPopup />}`).

Put a comment that explained the inline code on the function instead.

**Bad**

```tsx
<Combobox.Root
  onInputValueChange={(nextSearchValue, { reason }) => {
    if (reason !== 'input-change' && reason !== 'clear-press') return;
    setOwnSearchValue(nextSearchValue);
    onSearchChange?.(nextSearchValue);
  }}
>

<div
  data-wrapping={isWrapping ? '' : undefined}
  style={{ ...style, '--wfo-flex-group-gap': toSpaceValue(gap) } as CSSProperties}
/>
```

**Good**

```tsx
const handleInputValueChange = (nextSearchValue: string, { reason }: Combobox.Root.ChangeEventDetails) => {
  if (reason !== 'input-change' && reason !== 'clear-press') return;
  setOwnSearchValue(nextSearchValue);
  onSearchChange?.(nextSearchValue);
};

<Combobox.Root onInputValueChange={handleInputValueChange}>

// Module level: only uses its arguments. toDataFlag comes from src/utils/attributeFlags.ts.
const getGroupStyle = (style: CSSProperties | undefined, gap: WfoSpace) =>
  ({ ...style, '--wfo-flex-group-gap': toSpaceValue(gap) }) as CSSProperties;

<div data-wrapping={toDataFlag(isWrapping)} style={getGroupStyle(style, gap)} />
```

## Tests

- Unit tests use Jest, in `*.spec.ts` / `*.spec.tsx` files next to the code they test.
- Simulate user interaction with `@testing-library/user-event`, not `fireEvent`. `user-event` runs the full chain of browser events (pointer, focus, keyboard), like a real user. Create the user at the start of the test and `await` every interaction:

  ```tsx
  it('presses the item', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole('button', { name: 'Grid' }));
  });
  ```

  Use `fireEvent` only for an event that `user-event` cannot produce (for example a `scroll` or a custom event).

## Git and releases

- Commit on a feature branch, never directly on `main`.
- A pull request that changes the package includes a changeset (`.changeset/*.md`).
- Never publish to npm, create tags, or run version commands: the Changesets workflow does that.

## Applying this skill

When invoked, scan the code you're about to write or have just written for the rules above. If you find a violation in the diff, fix it before reporting the task complete. When reviewing a diff (e.g., during `/code-review`), call out violations as findings.
