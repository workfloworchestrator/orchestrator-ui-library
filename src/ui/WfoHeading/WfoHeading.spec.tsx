import React from 'react';

import { render, screen } from '@testing-library/react';

import { WfoHeading } from './WfoHeading';

describe('WfoHeading', () => {
  it.each([1, 2, 3, 4, 5, 6] as const)('renders an h%s with the same look by default', (level) => {
    render(<WfoHeading level={level}>Title</WfoHeading>);

    const heading = screen.getByRole('heading', { level, name: 'Title' });
    expect(heading.tagName).toBe(`H${level}`);
    expect(heading).toHaveAttribute('data-appearance-level', String(level));
    expect(heading).toHaveClass('root', `appearanceLevel${level}`);
  });

  it('keeps the tag from level when the look is different', () => {
    render(
      <WfoHeading level={2} appearanceLevel={4}>
        Title
      </WfoHeading>,
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveAttribute('data-appearance-level', '4');
    expect(heading).toHaveClass('appearanceLevel4');
  });

  it('passes HTML attributes to the heading', () => {
    render(
      <WfoHeading level={3} id="section-title" title="Full title">
        Title
      </WfoHeading>,
    );

    expect(screen.getByRole('heading', { level: 3 })).toHaveAttribute('id', 'section-title');
    expect(screen.getByRole('heading', { level: 3 })).toHaveAttribute('title', 'Full title');
  });
});
