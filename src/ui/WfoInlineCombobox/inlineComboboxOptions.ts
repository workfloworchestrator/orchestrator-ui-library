export type WfoInlineComboboxOption = {
  /** Stable key of the option, unique in the list. Keep it the same across re-renders and filtering; do not use the index. */
  id: string;
  /** The text of the option. The default search looks in it. */
  label: string;
  /** Searched instead of the label, for example the label plus another name of the same thing. */
  searchableLabel?: string;
  /** Makes this option the heading of the options after it, up to the next heading. It cannot be chosen. */
  isGroupLabel?: boolean;
  /** Shown, but cannot be chosen. */
  disabled?: boolean;
};

/** Options under one heading. Options before the first heading form a group without one. `items`, as Base UI needs. */
export type WfoInlineComboboxGroup<TOption extends WfoInlineComboboxOption> = {
  heading?: TOption;
  items: TOption[];
};

/**
 * Splits a flat list of options into groups at each group label.
 * A heading without options is left out.
 */
export const groupInlineComboboxOptions = <TOption extends WfoInlineComboboxOption>(
  options: TOption[],
): WfoInlineComboboxGroup<TOption>[] => {
  const groups: WfoInlineComboboxGroup<TOption>[] = [];

  options.forEach((option) => {
    if (option.isGroupLabel) {
      groups.push({ heading: option, items: [] });
      return;
    }
    const currentGroup = groups[groups.length - 1];
    if (currentGroup) {
      currentGroup.items.push(option);
    } else {
      groups.push({ items: [option] });
    }
  });

  return groups.filter((group) => group.items.length > 0);
};

/**
 * The default search: keeps the options whose searchableLabel (or else label) contains the search
 * value, in any case. The group labels stay; a heading that keeps no options is left out when the list is grouped.
 */
export const filterInlineComboboxOptions = <TOption extends WfoInlineComboboxOption>(
  options: TOption[],
  searchValue: string,
): TOption[] => {
  const normalizedSearchValue = searchValue.trim().toLowerCase();
  if (!normalizedSearchValue) {
    return options;
  }
  return options.filter(
    (option) =>
      option.isGroupLabel || (option.searchableLabel ?? option.label).toLowerCase().includes(normalizedSearchValue),
  );
};
