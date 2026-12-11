import React, { createRef } from 'react';

import { render, screen } from '@testing-library/react';

import { WfoFlexGroup, WfoFlexItem } from './WfoFlex';

describe('WfoFlexGroup', () => {
  it('defaults to a responsive row of stretched items with a gap of 200', () => {
    render(
      <WfoFlexGroup data-testid="group">
        <WfoFlexItem>First</WfoFlexItem>
      </WfoFlexGroup>,
    );
    const group = screen.getByTestId('group');

    expect(group).toHaveAttribute('data-direction', 'row');
    expect(group).toHaveAttribute('data-align-items', 'stretch');
    expect(group).toHaveAttribute('data-justify-content', 'start');
    expect(group).toHaveAttribute('data-responsive');
    expect(group).not.toHaveAttribute('data-wrapping');
    expect(group).toHaveStyle({ '--wfo-flex-group-gap': 'var(--wfo-space-200)' });
    expect(screen.getByText('First')).toBeInTheDocument();
  });

  it('passes the layout props on as data attributes and the gap as a space token', () => {
    render(
      <WfoFlexGroup
        data-testid="group"
        gap={0}
        direction="rowReverse"
        alignItems="center"
        justifyContent="spaceBetween"
        isWrapping
        isResponsive={false}
        style={{ marginTop: 4 }}
      />,
    );
    const group = screen.getByTestId('group');

    expect(group).toHaveAttribute('data-direction', 'rowReverse');
    expect(group).toHaveAttribute('data-align-items', 'center');
    expect(group).toHaveAttribute('data-justify-content', 'spaceBetween');
    expect(group).toHaveAttribute('data-wrapping');
    expect(group).not.toHaveAttribute('data-responsive');
    expect(group).toHaveStyle({ '--wfo-flex-group-gap': '0', marginTop: '4px' });
  });

  it('never makes a column responsive', () => {
    render(<WfoFlexGroup data-testid="group" direction="column" />);

    expect(screen.getByTestId('group')).not.toHaveAttribute('data-responsive');
  });

  it('forwards the ref to the div', () => {
    const ref = createRef<HTMLDivElement>();
    render(<WfoFlexGroup ref={ref} />);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe('WfoFlexItem', () => {
  it('grows by default', () => {
    render(<WfoFlexItem data-testid="item" />);
    const item = screen.getByTestId('item');

    expect(item).toHaveAttribute('data-grow');
    expect(item.style.getPropertyValue('--wfo-flex-item-grow')).toBe('');
  });

  it('is only as wide as its content with grow false', () => {
    render(<WfoFlexItem data-testid="item" grow={false} />);

    expect(screen.getByTestId('item')).not.toHaveAttribute('data-grow');
  });

  it('takes a number of shares of the free space', () => {
    render(<WfoFlexItem data-testid="item" grow={3} />);
    const item = screen.getByTestId('item');

    expect(item).toHaveAttribute('data-grow');
    expect(item).toHaveStyle({ '--wfo-flex-item-grow': '3' });
  });
});
