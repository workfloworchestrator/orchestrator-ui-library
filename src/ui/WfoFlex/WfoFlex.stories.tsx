import React from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { WfoButton } from '../WfoButton';
import { WfoPanel } from '../WfoPanel';
import { wfoSpaces } from '../space';
import { WfoFlexGroup, WfoFlexItem } from './WfoFlex';

const meta: Meta<typeof WfoFlexGroup> = {
  title: 'Design system/Flex',
  component: WfoFlexGroup,
  subcomponents: { WfoFlexItem },
  args: {
    gap: 200,
    direction: 'row',
    alignItems: 'stretch',
    justifyContent: 'start',
    isWrapping: false,
    isResponsive: true,
  },
  argTypes: {
    gap: { control: 'inline-radio', options: wfoSpaces },
    direction: { control: 'inline-radio', options: ['row', 'rowReverse', 'column', 'columnReverse'] },
    alignItems: { control: 'inline-radio', options: ['stretch', 'start', 'center', 'end', 'baseline'] },
    justifyContent: {
      control: 'inline-radio',
      options: ['start', 'center', 'end', 'spaceBetween', 'spaceAround', 'spaceEvenly'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A row or a column of items with a space token between them. By default the items stretch, the gap is 200 (16px) and a row stacks on small screens.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof WfoFlexGroup>;

/** Change every prop in the controls. Make the window narrower than 768px to see the row stack. */
export const Playground: Story = {
  render: (args) => (
    <WfoFlexGroup {...args}>
      <WfoFlexItem>
        <WfoPanel>First</WfoPanel>
      </WfoFlexItem>
      <WfoFlexItem>
        <WfoPanel>Second, with a longer text that takes more room</WfoPanel>
      </WfoFlexItem>
      <WfoFlexItem>
        <WfoPanel>Third</WfoPanel>
      </WfoFlexItem>
    </WfoFlexGroup>
  ),
};

/** grow false: as wide as the content. A number: that many shares of the free space. */
export const Grow: Story = {
  render: () => (
    <WfoFlexGroup>
      <WfoFlexItem grow={false}>
        <WfoPanel>grow false</WfoPanel>
      </WfoFlexItem>
      <WfoFlexItem>
        <WfoPanel>grow (1 share)</WfoPanel>
      </WfoFlexItem>
      <WfoFlexItem grow={2}>
        <WfoPanel>grow 2 (2 shares)</WfoPanel>
      </WfoFlexItem>
    </WfoFlexGroup>
  ),
};

/** A toolbar: the buttons go to the end, 100 (8px) apart. The children do not have to be WfoFlexItems. */
export const Toolbar: Story = {
  render: () => (
    <WfoFlexGroup justifyContent="end" alignItems="center" gap={100}>
      <WfoButton variant="secondary">Cancel</WfoButton>
      <WfoButton>Save</WfoButton>
    </WfoFlexGroup>
  ),
};
