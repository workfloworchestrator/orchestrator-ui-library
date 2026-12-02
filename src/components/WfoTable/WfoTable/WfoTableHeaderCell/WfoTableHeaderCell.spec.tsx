import React from 'react';

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { WfoTableHeaderCell } from './WfoTableHeaderCell';

jest.mock('@/components', () => ({
  WfoSortDirectionIcon: () => null,
}));

jest.mock('@/components/WfoTable/WfoTable/utils', () => ({
  getUpdatedSortOrder: jest.fn(),
}));

jest.mock('@/hooks', () => ({
  useWithOrchestratorTheme: () => ({
    getHeaderCellContentStyle: () => undefined,
    getTitleButtonStyle: () => undefined,
  }),
}));

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

describe('WfoTableHeaderCell', () => {
  it.each(['description', 'product.name', 'product.tag', 'customer.fullname', 'customer.shortcode', 'field[0]'])(
    'focuses the %s filter so typing and Enter apply it',
    async (fieldName) => {
      const user = userEvent.setup();
      const onSearch = jest.fn();
      render(
        <WfoTableHeaderCell fieldName={fieldName} onSearch={onSearch}>
          Filter column
        </WfoTableHeaderCell>,
      );

      await user.click(screen.getByRole('button', { name: 'Filter column' }));
      const searchField = await screen.findByRole('searchbox');
      await waitFor(() => expect(searchField).toHaveFocus());
      await user.keyboard('test value{Enter}');

      expect(onSearch).toHaveBeenCalledWith('test value');
      await waitFor(() => expect(screen.queryByRole('searchbox')).not.toBeInTheDocument());
    },
  );

  it('focuses the search field in its own popover', async () => {
    const user = userEvent.setup();
    render(
      <>
        <div className="euiPanel">
          <input type="search" className="euiFieldSearch description" />
        </div>
        <WfoTableHeaderCell fieldName="description" onSearch={jest.fn()}>
          Description
        </WfoTableHeaderCell>
      </>,
    );

    await user.click(screen.getByRole('button', { name: 'Description' }));
    const searchField = within(await screen.findByRole('dialog')).getByRole('searchbox');
    await waitFor(() => expect(searchField).toHaveFocus());
  });

  it('focuses the search field when reopened using the keyboard', async () => {
    const user = userEvent.setup();
    render(
      <WfoTableHeaderCell fieldName="product.name" onSearch={jest.fn()}>
        Product
      </WfoTableHeaderCell>,
    );

    const headerButton = screen.getByRole('button', { name: 'Product' });
    await user.click(headerButton);
    await waitFor(() => expect(screen.getByRole('searchbox')).toHaveFocus());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('searchbox')).not.toBeInTheDocument());
    screen.getByRole('button', { name: 'Product' }).focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('searchbox')).toHaveFocus());
  });

  it('keeps toggle filters usable', async () => {
    const user = userEvent.setup();
    const onSearch = jest.fn();
    render(
      <WfoTableHeaderCell fieldName="insync" onSearch={onSearch} isToggleFilter>
        In sync
      </WfoTableHeaderCell>,
    );

    await user.click(screen.getByRole('button', { name: 'In sync' }));
    await user.click(await screen.findByRole('button', { name: 'True' }));
    expect(onSearch).toHaveBeenCalledWith('true');
  });
});
