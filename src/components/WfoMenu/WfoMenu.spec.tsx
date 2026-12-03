import React from 'react';

import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { WfoMenu } from './WfoMenu';
import { useWfoMenu } from './WfoMenuContext';
import { WfoMenuItem } from './WfoMenuItem';
import { WfoMenuModalHost } from './WfoMenuModalHost';
import { WfoMenuSeparator } from './WfoMenuSeparator';

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

jest.mock('@/hooks', () => ({
  useOrchestratorTheme: () => ({ theme: { colors: {}, base: 16 }, isDarkModeActive: false }),
  useWithOrchestratorTheme: () => ({}),
}));

const CloseButton = () => {
  const { closeMenu } = useWfoMenu();
  return <button onClick={closeMenu}>Custom</button>;
};

const OpenModalItem = () => {
  const { openModal, closeModal } = useWfoMenu();
  return (
    <WfoMenuItem onClick={() => openModal(<button onClick={closeModal}>Close modal</button>)}>Show delta</WfoMenuItem>
  );
};

const openMenu = () => fireEvent.click(screen.getByLabelText('rowActions'));

describe('WfoMenu', () => {
  it('runs an item and closes the menu', async () => {
    const onRetry = jest.fn();
    render(
      <WfoMenu>
        <WfoMenuItem onClick={onRetry}>Retry</WfoMenuItem>
        <WfoMenuSeparator />
        <CloseButton />
      </WfoMenu>,
    );

    openMenu();
    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getByText('Custom')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText('Custom')).not.toBeInTheDocument());
  });

  it('keeps the menu open for an item with closeOnClick false', () => {
    render(
      <WfoMenu>
        <WfoMenuItem onClick={jest.fn()} closeOnClick={false}>
          Expand
        </WfoMenuItem>
        <CloseButton />
      </WfoMenu>,
    );

    openMenu();
    fireEvent.click(screen.getByText('Expand'));
    expect(screen.getByText('Custom')).toBeInTheDocument();
  });

  it('lets custom content close the menu', async () => {
    render(
      <WfoMenu>
        <CloseButton />
      </WfoMenu>,
    );

    openMenu();
    expect(screen.getByText('Custom')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Custom'));
    await waitFor(() => expect(screen.queryByText('Custom')).not.toBeInTheDocument());
  });

  it('keeps a modal open after its menu closes', async () => {
    render(
      <WfoMenu>
        <OpenModalItem />
        <CloseButton />
      </WfoMenu>,
    );

    openMenu();
    fireEvent.click(screen.getByText('Show delta'));
    await waitFor(() => expect(screen.queryByText('Custom')).not.toBeInTheDocument());
    expect(screen.getByText('Close modal')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Close modal'));
    expect(screen.queryByText('Close modal')).not.toBeInTheDocument();
  });

  it('does not pass menu clicks on to the table row', () => {
    const onRowClick = jest.fn();
    render(
      <div onClick={onRowClick}>
        <WfoMenu>
          <WfoMenuItem onClick={jest.fn()}>Retry</WfoMenuItem>
        </WfoMenu>
      </div>,
    );

    openMenu();
    fireEvent.click(screen.getByText('Retry'));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('keeps a hosted modal open when its row disappears', () => {
    const { rerender } = render(
      <WfoMenuModalHost>
        <WfoMenu>
          <OpenModalItem />
        </WfoMenu>
      </WfoMenuModalHost>,
    );

    openMenu();
    fireEvent.click(screen.getByText('Show delta'));
    rerender(<WfoMenuModalHost>{null}</WfoMenuModalHost>);

    expect(screen.getByText('Close modal')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Close modal'));
    expect(screen.queryByText('Close modal')).not.toBeInTheDocument();
  });
});
