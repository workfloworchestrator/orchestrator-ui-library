import React from 'react';

import '@testing-library/jest-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ProductLifecycleStatus, StartComboBoxOption } from '@/types';

import { WfoStartButtonComboBox, WfoStartButtonComboBoxProps } from './WfoStartButtonComboBox';
import { filterGroupedStartOptions, getStartWorkflowComboBoxOptions } from './utils';

let mockStartWorkflowFilters: string[] | undefined;

jest.mock('@/hooks', () => ({
  useGetOrchestratorConfig: () => ({ startWorkflowFilters: mockStartWorkflowFilters }),
}));

jest.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { rich: (key: string) => key }),
}));

// The @/utils barrel imports the whole component tree, which hits a circular import in Jest
jest.mock('@/utils', () => jest.requireActual('@/utils/getProductLifecycleStatus'));

const groupedOptions = getStartWorkflowComboBoxOptions(
  [
    { workflowName: 'create_node', productId: 'id-node', productName: 'node Cisco' },
    { workflowName: 'create_core_link', productId: 'id-core-link', productName: 'core link' },
    { workflowName: 'create_ip_service', productId: 'id-ip-service', productName: 'ip service' },
  ],
  'name',
  { 'CESNET BB': ['node Cisco', 'core link'] },
  'Other',
);

const taskOptions: StartComboBoxOption[] = [
  { id: 'task_clean_up', data: { workflowName: 'task_clean_up' }, label: 'Clean up tasks' },
  { id: 'task_validate', data: { workflowName: 'task_validate' }, label: 'Validate products', disabled: true },
];

const renderComboBox = (props: Partial<WfoStartButtonComboBoxProps> = {}) => {
  const onOptionChange = jest.fn();
  render(
    <WfoStartButtonComboBox
      buttonText="New subscription"
      options={groupedOptions}
      onOptionChange={onOptionChange}
      optionsFilter={filterGroupedStartOptions}
      isProcess
      {...props}
    />,
  );
  return onOptionChange;
};

const getButton = () => screen.getByRole('button', { name: 'New subscription' });
const openDropdown = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(getButton());
  return screen.findByRole('dialog', { name: 'New subscription' });
};
const getSearchField = () => screen.getByPlaceholderText('filterOptions');

describe('WfoStartButtonComboBox', () => {
  beforeEach(() => {
    mockStartWorkflowFilters = undefined;
  });

  describe('with grouped options', () => {
    it('keeps all products of a group matching the search value under its heading', async () => {
      const user = userEvent.setup();
      renderComboBox();
      await openDropdown(user);

      await user.type(getSearchField(), 'bb');

      expect(screen.getByText('CESNET BB')).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^core link/ })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^node Cisco/ })).toBeInTheDocument();
      expect(screen.queryByText('Other')).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /^ip service/ })).not.toBeInTheDocument();
    });

    it('selects the first product, not the group heading, by keyboard and closes the dropdown', async () => {
      const user = userEvent.setup();
      const onOptionChange = renderComboBox();
      await openDropdown(user);

      await user.type(getSearchField(), 'bb');
      await user.keyboard('{ArrowDown}{Enter}');

      expect(onOptionChange).toHaveBeenCalledTimes(1);
      expect(onOptionChange).toHaveBeenCalledWith(
        expect.objectContaining({
          label: 'core link',
          data: { workflowName: 'create_core_link', productId: 'id-core-link' },
        }),
      );
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('resets the search when the dropdown is closed and opened again', async () => {
      const user = userEvent.setup();
      renderComboBox();
      await openDropdown(user);
      await user.type(getSearchField(), 'bb');
      expect(screen.queryByRole('option', { name: /^ip service/ })).not.toBeInTheDocument();

      await user.click(getButton());
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      await openDropdown(user);

      expect(getSearchField()).toHaveValue('');
      expect(screen.getByText('Other')).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^ip service/ })).toBeInTheDocument();
    });
  });

  it('puts focus in the search field when the dropdown opens', async () => {
    const user = userEvent.setup();
    renderComboBox();

    await openDropdown(user);

    await waitFor(() => expect(getSearchField()).toHaveFocus());
  });

  it('closes on Escape in the search field and gives focus back to the button', async () => {
    const user = userEvent.setup();
    renderComboBox();
    await openDropdown(user);
    await waitFor(() => expect(getSearchField()).toHaveFocus());

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(getButton()).toHaveFocus();
  });

  it('clears the search with the clear button and stays open', async () => {
    const user = userEvent.setup();
    renderComboBox();
    await openDropdown(user);
    await user.type(getSearchField(), 'bb');

    await user.click(screen.getByRole('button', { name: 'clearSearchInput' }));

    expect(getSearchField()).toHaveValue('');
    expect(getSearchField()).toHaveFocus();
    expect(screen.getByRole('option', { name: /^ip service/ })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'New subscription' })).toBeInTheDocument();
  });

  it('shows a message when no option matches the search', async () => {
    const user = userEvent.setup();
    renderComboBox();
    await openDropdown(user);

    await user.type(getSearchField(), 'xyz');

    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText('noMatchingOptions')).toBeInTheDocument();
  });

  describe('with a flat list and a disabled option', () => {
    it('filters with the default search', async () => {
      const user = userEvent.setup();
      renderComboBox({ buttonText: 'New task', options: taskOptions, optionsFilter: undefined, isProcess: false });
      await user.click(screen.getByRole('button', { name: 'New task' }));

      await user.type(await screen.findByPlaceholderText('filterOptions'), 'clean');

      expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Clean up tasks']);
    });

    it('shows why an option is disabled and does not select it', async () => {
      const user = userEvent.setup();
      const onOptionChange = renderComboBox({
        buttonText: 'New task',
        options: taskOptions,
        optionsFilter: undefined,
        isProcess: false,
      });
      await user.click(screen.getByRole('button', { name: 'New task' }));
      const disabledOption = await screen.findByRole('option', { name: 'Validate products' });

      expect(disabledOption).toHaveAttribute('aria-disabled', 'true');
      await user.hover(within(disabledOption).getByText('Validate products'));
      expect(await screen.findByText('disabledInsufficientRights')).toBeInTheDocument();

      await user.click(disabledOption);
      expect(onOptionChange).not.toHaveBeenCalled();
    });
  });

  describe('with product status filters', () => {
    it('lets the user pick another product status and keeps the dropdown open', async () => {
      mockStartWorkflowFilters = ['active', 'phase out'];
      const setSelectedProductStatus = jest.fn();
      const user = userEvent.setup();
      renderComboBox({ selectedProductStatus: ProductLifecycleStatus.ACTIVE, setSelectedProductStatus });
      await openDropdown(user);

      await user.click(screen.getByRole('button', { name: 'active' }));
      const statusPopup = await screen.findByRole('dialog', { name: 'productStatus' });
      await user.click(within(statusPopup).getByRole('button', { name: 'phase out' }));

      expect(setSelectedProductStatus).toHaveBeenCalledWith(ProductLifecycleStatus.PHASE_OUT);
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'productStatus' })).not.toBeInTheDocument());
      expect(screen.getByRole('dialog', { name: 'New subscription' })).toBeInTheDocument();
    });

    it('has no status picker without a setter', async () => {
      mockStartWorkflowFilters = ['active', 'phase out'];
      const user = userEvent.setup();
      renderComboBox();
      await openDropdown(user);

      expect(screen.queryByRole('button', { name: 'active' })).not.toBeInTheDocument();
    });
  });
});
