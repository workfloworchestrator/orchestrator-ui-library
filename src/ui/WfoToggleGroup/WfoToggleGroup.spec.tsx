import React, { useState } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import { WfoToggleGroup, WfoToggleGroupItem } from './WfoToggleGroup';

const ControlledExample = () => {
  const [viewValue, setViewValue] = useState<string[]>(['list']);
  return (
    <>
      <WfoToggleGroup aria-label="View" value={viewValue} onValueChange={setViewValue}>
        <WfoToggleGroupItem value="list">List</WfoToggleGroupItem>
        <WfoToggleGroupItem value="grid">Grid</WfoToggleGroupItem>
      </WfoToggleGroup>
      <output>{viewValue.join(',')}</output>
    </>
  );
};

describe('WfoToggleGroup', () => {
  it('presses one item at a time by default', () => {
    render(<ControlledExample />);
    const listItem = screen.getByRole('button', { name: 'List' });
    const gridItem = screen.getByRole('button', { name: 'Grid' });

    expect(listItem).toHaveAttribute('aria-pressed', 'true');
    expect(gridItem).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(gridItem);
    expect(listItem).toHaveAttribute('aria-pressed', 'false');
    expect(gridItem).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('grid');
  });

  it('presses more items with multiple', () => {
    render(
      <WfoToggleGroup aria-label="Columns" multiple defaultValue={['name']}>
        <WfoToggleGroupItem value="name">Name</WfoToggleGroupItem>
        <WfoToggleGroupItem value="status">Status</WfoToggleGroupItem>
      </WfoToggleGroup>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Status' }));
    expect(screen.getByRole('button', { name: 'Name' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Status' })).toHaveAttribute('aria-pressed', 'true');
  });

  it.each([
    ['one item', false],
    ['multiple items', true],
  ])('keeps the last pressed item pressed with disallowEmptySelection (%s)', (_, isMultiple) => {
    const handleValueChange = jest.fn();
    render(
      <WfoToggleGroup
        aria-label="View"
        multiple={isMultiple}
        disallowEmptySelection
        defaultValue={['list']}
        onValueChange={handleValueChange}
      >
        <WfoToggleGroupItem value="list">List</WfoToggleGroupItem>
        <WfoToggleGroupItem value="grid">Grid</WfoToggleGroupItem>
      </WfoToggleGroup>,
    );
    const listItem = screen.getByRole('button', { name: 'List' });

    fireEvent.click(listItem);
    expect(listItem).toHaveAttribute('aria-pressed', 'true');
    expect(handleValueChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Grid' }));
    expect(handleValueChange).toHaveBeenCalledWith(isMultiple ? ['list', 'grid'] : ['grid'], expect.anything());
  });

  it('unpresses the last pressed item without disallowEmptySelection', () => {
    render(
      <WfoToggleGroup aria-label="View" defaultValue={['list']}>
        <WfoToggleGroupItem value="list">List</WfoToggleGroupItem>
      </WfoToggleGroup>,
    );
    const listItem = screen.getByRole('button', { name: 'List' });

    fireEvent.click(listItem);
    expect(listItem).toHaveAttribute('aria-pressed', 'false');
  });

  it('sets size, full width and icon-only as data attributes', () => {
    render(
      <WfoToggleGroup aria-label="View" size="small" isFullWidth>
        <WfoToggleGroupItem value="grid" aria-label="Grid" icon={<svg />} />
      </WfoToggleGroup>,
    );

    const group = screen.getByRole('group', { name: 'View' });
    expect(group).toHaveAttribute('data-size', 'small');
    expect(group).toHaveAttribute('data-full-width', '');
    expect(screen.getByRole('button', { name: 'Grid' })).toHaveAttribute('data-icon-only', '');
  });
});
