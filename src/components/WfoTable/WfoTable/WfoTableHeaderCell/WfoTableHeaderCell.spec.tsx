import React from 'react';

import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { WfoTableHeaderCell } from './WfoTableHeaderCell';

jest.mock('@/hooks', () => ({
  useWithOrchestratorTheme: () => ({
    getHeaderCellContentStyle: () => {},
    getTitleButtonStyle: () => {},
  }),
}));

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

describe('WfoTableHeaderCell', () => {
  it.each([['description'], ['product.tag']])(
    'focuses the search input of the %s column when the popover opens',
    async (fieldName) => {
      render(
        <WfoTableHeaderCell fieldName={fieldName} onSearch={jest.fn()}>
          {fieldName}
        </WfoTableHeaderCell>,
      );

      fireEvent.click(screen.getByRole('button', { name: fieldName }));

      const searchField = await screen.findByPlaceholderText('search');
      await waitFor(() => expect(searchField).toHaveFocus());
    },
  );
});
