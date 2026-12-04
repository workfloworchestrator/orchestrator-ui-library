import React from 'react';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { WfoButton } from '../WfoButton';
import { WfoTooltip } from './WfoTooltip';

describe('WfoTooltip', () => {
  it('shows the content on hover and hides it when the pointer leaves', async () => {
    const user = userEvent.setup();
    render(
      <WfoTooltip content="You may not start this workflow" delay={0}>
        <span>core link</span>
      </WfoTooltip>,
    );

    expect(screen.queryByText('You may not start this workflow')).not.toBeInTheDocument();

    await user.hover(screen.getByText('core link'));
    expect(await screen.findByText('You may not start this workflow')).toBeInTheDocument();

    await user.unhover(screen.getByText('core link'));
    await waitFor(() => expect(screen.queryByText('You may not start this workflow')).not.toBeInTheDocument());
  });

  it('shows the content when the element gets keyboard focus', async () => {
    const user = userEvent.setup();
    render(
      <WfoTooltip content="Reload the page data">
        <WfoButton>Refresh</WfoButton>
      </WfoTooltip>,
    );

    await user.tab();

    expect(screen.getByRole('button', { name: 'Refresh' })).toHaveFocus();
    expect(await screen.findByText('Reload the page data')).toBeInTheDocument();
  });
});
