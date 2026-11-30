import React, { useContext } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import { ConfirmationDialogContext, ConfirmationDialogContextWrapper } from '@/contexts/ConfirmationDialogProvider';

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

const onConfirm = jest.fn();

function OpenDialogButton() {
  const { showConfirmDialog } = useContext(ConfirmationDialogContext);

  return <button onClick={() => showConfirmDialog({ question: 'Proceed?', onConfirm })}>Open dialog</button>;
}

function openDialog() {
  render(
    <ConfirmationDialogContextWrapper>
      <OpenDialogButton />
    </ConfirmationDialogContextWrapper>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Open dialog' }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
}

describe('confirmation dialog dismissal', () => {
  it('closes without confirming when the close icon is clicked', () => {
    openDialog();

    fireEvent.click(screen.getByRole('button', { name: 'Closes this modal window' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('closes without confirming when Escape is pressed', () => {
    openDialog();

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
