import React, { useState } from 'react';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { WfoButton } from '../WfoButton';
import { WfoPopoverPopup, WfoPopoverRoot, WfoPopoverTrigger } from './WfoPopover';

const Example = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <WfoPopoverRoot open={isOpen} onOpenChange={setIsOpen}>
        <WfoPopoverTrigger render={<WfoButton>Actions</WfoButton>} />
        <WfoPopoverPopup aria-label="Subscription actions" padding={100}>
          <WfoButton variant="ghost">Modify</WfoButton>
          <WfoButton variant="ghost">Terminate</WfoButton>
        </WfoPopoverPopup>
      </WfoPopoverRoot>
      <p>Outside the popover</p>
    </>
  );
};

const openPopover = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Actions' }));
  return screen.findByRole('dialog', { name: 'Subscription actions' });
};

describe('WfoPopover', () => {
  it('opens from the trigger and moves focus into the popup', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Actions' });

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const popup = await openPopover(user);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(popup).toHaveStyle({ '--wfo-popover-padding': 'var(--wfo-space-100)' });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Modify' })).toHaveFocus());
  });

  it('closes on Escape and gives focus back to the trigger', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await openPopover(user);

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Actions' })).toHaveFocus();
  });

  it('closes on a click outside', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await openPopover(user);

    await user.click(screen.getByText('Outside the popover'));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('moves through the popup with Tab and closes when focus leaves it', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await openPopover(user);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Modify' })).toHaveFocus());

    await user.tab();
    expect(screen.getByRole('button', { name: 'Terminate' })).toHaveFocus();
    await user.tab();

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
