import React from 'react';

import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { WfoRowActionsMenu } from './WfoRowActionsMenu';

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

jest.mock('@/hooks', () => ({
  useOrchestratorTheme: () => ({ theme: { colors: {}, base: 16 }, isDarkModeActive: false }),
  useWithOrchestratorTheme: () => ({}),
}));

describe('WfoRowActionsMenu', () => {
  it('renders nothing when the row has no actions', () => {
    const { container } = render(<WfoRowActionsMenu actions={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('runs an action and closes the menu', async () => {
    const onRetry = jest.fn();
    render(
      <WfoRowActionsMenu
        actions={[
          { id: 'retry', label: 'Retry', onClick: onRetry },
          { id: 'custom', render: (closeMenu) => <button onClick={closeMenu}>Custom</button> },
        ]}
      />,
    );

    fireEvent.click(screen.getByLabelText('rowActions'));
    expect(screen.getByText('Custom')).toBeInTheDocument();
    // The custom section sits below a divider
    expect(screen.getByRole('separator')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText('Custom')).not.toBeInTheDocument());
  });
});
