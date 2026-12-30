import React from 'react';

import { render, screen } from '@testing-library/react';

import { WfoSeparator } from './WfoSeparator';

describe('WfoSeparator', () => {
  it('is horizontal by default', () => {
    render(<WfoSeparator />);

    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('can be vertical', () => {
    render(<WfoSeparator orientation="vertical" />);

    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('keeps the class name and id of the caller', () => {
    render(<WfoSeparator id="below-title" className="custom" />);

    const separator = screen.getByRole('separator');

    expect(separator).toHaveAttribute('id', 'below-title');
    expect(separator).toHaveClass('custom');
  });

  it('sets no inline style', () => {
    render(<WfoSeparator />);

    expect(screen.getByRole('separator')).not.toHaveAttribute('style');
  });
});
