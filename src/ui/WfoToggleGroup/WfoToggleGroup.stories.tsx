import React, { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withColumn } from '@/storybook/decorators';

import { WfoToggleGroup, WfoToggleGroupItem } from './WfoToggleGroup';

const meta: Meta<typeof WfoToggleGroup> = {
  title: 'Design system/Toggle group',
  component: WfoToggleGroup,
  args: {
    'aria-label': 'View',
    size: 'medium',
    multiple: false,
    isFullWidth: false,
    disallowEmptySelection: false,
    disabled: false,
    loopFocus: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (toggleGroupArgs) => (
    <WfoToggleGroup {...toggleGroupArgs} defaultValue={['list']}>
      <WfoToggleGroupItem value="list">List</WfoToggleGroupItem>
      <WfoToggleGroupItem value="grid">Grid</WfoToggleGroupItem>
      <WfoToggleGroupItem value="table">Table</WfoToggleGroupItem>
    </WfoToggleGroup>
  ),
};
export default meta;

type Story = StoryObj<typeof WfoToggleGroup>;

/** Change every prop in the controls. */
export const Playground: Story = {};

/** More items can be pressed at the same time. */
export const Multiple: Story = { args: { multiple: true, 'aria-label': 'Columns' } };

/** One item stays pressed: pressing the pressed item does nothing. */
export const DisallowEmptySelection: Story = { args: { disallowEmptySelection: true } };

const ControlledToggleGroup = () => {
  const [viewValue, setViewValue] = useState<string[]>(['grid']);

  return (
    <>
      <WfoToggleGroup aria-label="View" value={viewValue} onValueChange={setViewValue}>
        <WfoToggleGroupItem value="list">List</WfoToggleGroupItem>
        <WfoToggleGroupItem value="grid">Grid</WfoToggleGroupItem>
      </WfoToggleGroup>
      <span>Pressed: {viewValue.join(', ') || 'none'}</span>
    </>
  );
};

/** The value lives in React state through `value` and `onValueChange`. */
export const Controlled: Story = { decorators: [withColumn], render: () => <ControlledToggleGroup /> };
