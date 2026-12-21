import React from 'react';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { WfoButton } from '../WfoButton';
import { WfoTooltip } from './WfoTooltip';

describe('WfoTooltip', () => {
  it('shows the content on hover and hides it when the pointer leaves', async () => {
    const user = userEvent.setup();
    render(
      <WfoTooltip tooltipContent="You may not start this workflow" delay={0}>
        <span>core link</span>
      </WfoTooltip>,
    );

    expect(screen.queryByText('You may not start this workflow')).not.toBeInTheDocument();

    await user.hover(screen.getByText('core link'));
    expect(await screen.findByText('You may not start this workflow')).toBeInTheDocument();

    await user.unhover(screen.getByText('core link'));
    await waitFor(() => expect(screen.queryByText('You may not start this workflow')).not.toBeInTheDocument());
  });

  it('shows the content when an element inside gets keyboard focus', async () => {
    const user = userEvent.setup();
    render(
      <WfoTooltip tooltipContent="Reload the page data">
        <WfoButton>Refresh</WfoButton>
      </WfoTooltip>,
    );

    await user.tab();

    expect(screen.getByRole('button', { name: 'Refresh' })).toHaveFocus();
    expect(await screen.findByText('Reload the page data')).toBeInTheDocument();
  });

  it('opens below plain text, like a table cell value', async () => {
    const user = userEvent.setup();
    render(
      <WfoTooltip tooltipContent="Search: subscription.description: IRB SP" delay={0}>
        IRB SP ah001a-jnx-okt-rg26-0a
      </WfoTooltip>,
    );

    await user.hover(screen.getByText('IRB SP ah001a-jnx-okt-rg26-0a'));

    expect(await screen.findByText('Search: subscription.description: IRB SP')).toHaveAttribute('data-side', 'bottom');
  });

  it('puts the className on the tooltip itself, not on the children', async () => {
    const user = userEvent.setup();
    render(
      <WfoTooltip tooltipContent="A note" className="hidden-tooltip" delay={0}>
        <span>Note</span>
      </WfoTooltip>,
    );

    await user.hover(screen.getByText('Note'));

    expect(await screen.findByText('A note')).toHaveClass('hidden-tooltip');
    expect(screen.getByText('Note').parentElement).not.toHaveClass('hidden-tooltip');
  });
});
