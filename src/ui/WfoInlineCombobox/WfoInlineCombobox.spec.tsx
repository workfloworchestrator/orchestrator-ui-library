import React, { useState } from 'react';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { WfoInlineCombobox, WfoInlineComboboxProps } from './WfoInlineCombobox';
import { WfoInlineComboboxOption } from './inlineComboboxOptions';

type ProductOption = WfoInlineComboboxOption & { productId?: string };

const groupedOptions: ProductOption[] = [
  { id: 'Core', label: 'Core', isGroupLabel: true },
  { id: 'core link', label: 'core link', productId: 'id-core-link' },
  { id: 'node Cisco', label: 'node Cisco', productId: 'id-node', disabled: true },
  { id: 'Other', label: 'Other', isGroupLabel: true },
  { id: 'ip service', label: 'ip service', productId: 'id-ip-service' },
];

const flatOptions: ProductOption[] = [
  { id: 'Fast link', label: 'Fast link', searchableLabel: 'Fast link core_link', productId: 'id-fast' },
  { id: 'Port', label: 'Port', productId: 'id-port' },
];

const renderInlineCombobox = (props: Partial<WfoInlineComboboxProps<ProductOption>> = {}) => {
  const onOptionSelect = jest.fn();
  render(
    <WfoInlineCombobox<ProductOption>
      options={groupedOptions}
      onOptionSelect={onOptionSelect}
      searchPlaceholder="Filter options"
      clearSearchLabel="Clear search input"
      emptyMessage={(searchValue) => `${searchValue} matches no options`}
      {...props}
    />,
  );
  return { onOptionSelect, searchField: screen.getByRole('combobox', { name: 'Filter options' }) };
};

const getOptionLabels = () => screen.queryAllByRole('option').map((option) => option.textContent);

describe('WfoInlineCombobox', () => {
  it('shows the options under their group labels', () => {
    renderInlineCombobox();

    expect(screen.getByRole('group', { name: 'Core' })).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Other' })).getByRole('option')).toHaveTextContent('ip service');
    expect(getOptionLabels()).toEqual(['core link', 'node Cisco', 'ip service']);
    expect(screen.getByRole('option', { name: 'node Cisco' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('shows a flat list without groups', () => {
    renderInlineCombobox({ options: flatOptions });

    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    expect(getOptionLabels()).toEqual(['Fast link', 'Port']);
  });

  it('filters on the search value and marks it in the labels', async () => {
    const user = userEvent.setup();
    const { searchField } = renderInlineCombobox();

    await user.type(searchField, 'LINK');

    expect(getOptionLabels()).toEqual(['core link']);
    expect(screen.queryByRole('group', { name: 'Other' })).not.toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'core link' }).querySelector('mark')).toHaveTextContent('link');
  });

  it('searches the searchable label', async () => {
    const user = userEvent.setup();
    const { searchField } = renderInlineCombobox({ options: flatOptions });

    await user.type(searchField, 'core_link');

    expect(getOptionLabels()).toEqual(['Fast link']);
  });

  it('empties the search with the clear button and keeps the focus in the search field', async () => {
    const user = userEvent.setup();
    const onSearchChange = jest.fn();
    const { searchField } = renderInlineCombobox({ onSearchChange });
    expect(screen.queryByRole('button', { name: 'Clear search input' })).not.toBeInTheDocument();

    await user.type(searchField, 'link');
    await user.click(screen.getByRole('button', { name: 'Clear search input' }));

    expect(searchField).toHaveValue('');
    expect(searchField).toHaveFocus();
    expect(onSearchChange).toHaveBeenLastCalledWith('');
    expect(getOptionLabels()).toEqual(['core link', 'node Cisco', 'ip service']);
    expect(screen.queryByRole('button', { name: 'Clear search input' })).not.toBeInTheDocument();
  });

  it('shows the empty message with the search value when nothing matches', async () => {
    const user = userEvent.setup();
    const { searchField } = renderInlineCombobox();

    await user.type(searchField, 'xyz');

    expect(getOptionLabels()).toEqual([]);
    expect(screen.getByText('xyz matches no options')).toBeInTheDocument();
  });

  it('chooses an option with the arrow keys and Enter, and skips group labels', async () => {
    const user = userEvent.setup();
    const { onOptionSelect, searchField } = renderInlineCombobox();

    await user.click(searchField);
    await user.keyboard('{ArrowDown}{Enter}');

    expect(onOptionSelect).toHaveBeenCalledTimes(1);
    expect(onOptionSelect).toHaveBeenCalledWith(groupedOptions[1]);
    // The search stays as it is: the label of the chosen option does not go into the field.
    expect(searchField).toHaveValue('');
  });

  it('chooses an option on click, but not a disabled one', async () => {
    const user = userEvent.setup();
    const { onOptionSelect } = renderInlineCombobox();

    await user.click(screen.getByRole('option', { name: 'node Cisco' }));
    expect(onOptionSelect).not.toHaveBeenCalled();

    await user.click(screen.getByRole('option', { name: 'ip service' }));
    expect(onOptionSelect).toHaveBeenCalledWith(groupedOptions[4]);
  });

  it('uses renderOption for the options, not for the group labels', async () => {
    const user = userEvent.setup();
    const renderOption = jest.fn((option: ProductOption, searchValue: string) => `${option.label} (${searchValue})`);
    const { searchField } = renderInlineCombobox({ renderOption });

    await user.type(searchField, 'i');

    expect(getOptionLabels()).toEqual(['core link (i)', 'node Cisco (i)', 'ip service (i)']);
    expect(renderOption).not.toHaveBeenCalledWith(expect.objectContaining({ isGroupLabel: true }), expect.anything());
  });

  it('replaces the default search with filterOptions', async () => {
    const user = userEvent.setup();
    const filterOptions = jest.fn((options: ProductOption[], searchValue: string) =>
      options.filter((option) => option.isGroupLabel || option.productId === searchValue),
    );
    const { searchField } = renderInlineCombobox({ filterOptions });

    await user.type(searchField, 'id-ip-service');

    expect(filterOptions).toHaveBeenLastCalledWith(groupedOptions, 'id-ip-service');
    expect(getOptionLabels()).toEqual(['ip service']);
  });

  it('shows pre-filtered options as they are and reports the search value', async () => {
    const user = userEvent.setup();
    const onSearchChange = jest.fn();
    const ServerSearch = () => {
      const [searchValue, setSearchValue] = useState('');
      return (
        <WfoInlineCombobox<ProductOption>
          // The "server" only knows Port, whatever the search value.
          options={[flatOptions[1]]}
          isPreFiltered
          searchValue={searchValue}
          onSearchChange={(value) => {
            onSearchChange(value);
            setSearchValue(value);
          }}
          onOptionSelect={jest.fn()}
          searchPlaceholder="Filter options"
          clearSearchLabel="Clear search input"
          emptyMessage="No options"
        />
      );
    };
    render(<ServerSearch />);

    await user.type(screen.getByRole('combobox', { name: 'Filter options' }), 'fa');

    expect(onSearchChange).toHaveBeenLastCalledWith('fa');
    expect(screen.getByRole('combobox')).toHaveValue('fa');
    expect(getOptionLabels()).toEqual(['Port']);
  });

  it('passes the class name on', () => {
    const { container } = render(
      <WfoInlineCombobox
        options={flatOptions}
        onOptionSelect={jest.fn()}
        searchPlaceholder="Filter options"
        clearSearchLabel="Clear search input"
        emptyMessage="No options"
        className="custom-width"
      />,
    );

    expect(container.querySelector('.custom-width')).toBeInTheDocument();
  });
});
