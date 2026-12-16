import React, { ReactNode, Ref, useState } from 'react';

import { Combobox } from '@base-ui/react/combobox';

import { joinClassNames } from '@/utils/joinClassNames';

import { WfoHighlight } from '../WfoHighlight';
import { WfoSearchInput } from '../WfoSearchInput';
import styles from './WfoInlineCombobox.module.css';
import {
  WfoInlineComboboxGroup,
  WfoInlineComboboxOption,
  filterInlineComboboxOptions,
  groupInlineComboboxOptions,
} from './inlineComboboxOptions';

export type WfoInlineComboboxProps<TOption extends WfoInlineComboboxOption> = {
  /** A flat list: an option with `isGroupLabel` is the heading of the options after it. */
  options: TOption[];
  /** Called with the option that the user chooses, by click or with the arrow keys and Enter. */
  onOptionSelect: (option: TOption) => void;
  /** The content of an option. Default: the label, with the search value marked. Not used for group labels. */
  renderOption?: (option: TOption, searchValue: string) => ReactNode;
  /**
   * Replaces the default search: gets all options and the search value, returns the options to show.
   * Keep the group labels you want to show. A group label without options after it is left out.
   */
  filterOptions?: (options: TOption[], searchValue: string) => TOption[];
  /**
   * The options are already filtered, for example by the server: shows them as they are.
   * Use `onSearchChange` to hear the search value.
   */
  isPreFiltered?: boolean;
  /** The search value, when you control it. Without it, the combobox keeps its own, empty at first. */
  searchValue?: string;
  /** Called with every new search value the user types. */
  onSearchChange?: (searchValue: string) => void;
  /** Placeholder of the search field. Also its name for screen readers. */
  searchPlaceholder: string;
  /** Name of the button that empties the search field, for screen readers. The button shows when there is a search value. */
  clearSearchLabel: string;
  /** Shown when there is no option to show. A function gets the search value. */
  emptyMessage: ReactNode | ((searchValue: string) => ReactNode);
  /** Ref to the search field, for example to focus it when a popover opens. */
  searchInputRef?: Ref<HTMLInputElement>;
  className?: string;
};

/**
 * A search field above a list of options to choose one from. The list is always open: put it in a WfoPopoverPopup
 * for a dropdown. Arrow keys move through the options and Enter chooses one; disabled options and group labels cannot
 * be chosen. Built on the Base UI Combobox.
 */
export const WfoInlineCombobox = <TOption extends WfoInlineComboboxOption>({
  options,
  onOptionSelect,
  renderOption,
  filterOptions = filterInlineComboboxOptions,
  isPreFiltered = false,
  searchValue: controlledSearchValue,
  onSearchChange,
  searchPlaceholder,
  clearSearchLabel,
  emptyMessage,
  searchInputRef,
  className,
}: WfoInlineComboboxProps<TOption>) => {
  const [ownSearchValue, setOwnSearchValue] = useState('');
  const searchValue = controlledSearchValue ?? ownSearchValue;
  const hasSearchValue = searchValue !== '';

  const visibleOptions = isPreFiltered ? options : filterOptions(options, searchValue);
  const isGrouped = options.some((option) => option.isGroupLabel);
  const items = isGrouped ? groupInlineComboboxOptions(visibleOptions) : visibleOptions;

  const renderItem = (option: TOption) => (
    <Combobox.Item key={option.id} value={option} disabled={option.disabled} className={styles.option}>
      {renderOption ? renderOption(option, searchValue) : <WfoHighlight text={option.label} search={searchValue} />}
    </Combobox.Item>
  );

  const renderGroup = (group: WfoInlineComboboxGroup<TOption>) => (
    <Combobox.Group key={group.heading ? group.heading.id : 'no-heading'} items={group.items} className={styles.group}>
      {group.heading && <Combobox.GroupLabel className={styles.groupLabel}>{group.heading.label}</Combobox.GroupLabel>}
      <Combobox.Collection>{renderItem}</Combobox.Collection>
    </Combobox.Group>
  );

  const handleValueChange = (option: TOption | null) => {
    if (option) onOptionSelect(option);
  };

  const handleInputValueChange = (nextSearchValue: string, { reason }: Combobox.Root.ChangeEventDetails) => {
    if (reason !== 'input-change' && reason !== 'clear-press') return;
    setOwnSearchValue(nextSearchValue);
    onSearchChange?.(nextSearchValue);
  };

  const handleOpenChange = (_: boolean, eventDetails: Combobox.Root.OpenChangeEventDetails) => {
    if (eventDetails.reason === 'escape-key') eventDetails.allowPropagation();
  };

  return (
    <Combobox.Root<TOption>
      inline
      open
      items={items}
      // Filtering already happened above.
      filter={null}
      // Choosing an option does not keep it selected: every choice calls onOptionSelect.
      value={null}
      onValueChange={handleValueChange}
      itemToStringLabel={(option) => option.label}
      inputValue={searchValue}
      onInputValueChange={handleInputValueChange}
      onOpenChange={handleOpenChange}
    >
      <div className={joinClassNames(styles.root, className)}>
        <WfoSearchInput
          ref={searchInputRef}
          render={<Combobox.Input />}
          clearRender={<Combobox.Clear keepMounted />}
          hasValue={hasSearchValue}
          placeholder={searchPlaceholder}
          clearLabel={clearSearchLabel}
          className={styles.search}
        />
        <Combobox.Empty>
          <div className={styles.empty}>
            {typeof emptyMessage === 'function' ? emptyMessage(searchValue) : emptyMessage}
          </div>
        </Combobox.Empty>
        <Combobox.List className={styles.list}>{isGrouped ? renderGroup : renderItem}</Combobox.List>
      </div>
    </Combobox.Root>
  );
};
