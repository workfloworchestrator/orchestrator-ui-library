import React from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withColumn } from '@/storybook/decorators';

import { WfoFlexGroup } from '../WfoFlex';
import { WfoSeparator } from './WfoSeparator';
import styles from './WfoSeparator.stories.module.css';

const meta: Meta<typeof WfoSeparator> = {
  title: 'Design system/Separator',
  component: WfoSeparator,
  args: { orientation: 'horizontal' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    className: { control: false },
  },
};
export default meta;

type Story = StoryObj<typeof WfoSeparator>;

export const Playground: Story = {
  render: (separatorArgs) => {
    const direction = separatorArgs.orientation === 'vertical' ? 'row' : 'column';

    return (
      <WfoFlexGroup direction={direction} gap={0} isResponsive={false}>
        <span>Before</span>
        <WfoSeparator {...separatorArgs} />
        <span>After</span>
      </WfoFlexGroup>
    );
  },
};

export const Horizontal: Story = {
  render: () => (
    <div>
      <p>Details of the subscription.</p>
      <WfoSeparator />
      <p>Related subscriptions.</p>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <WfoFlexGroup gap={0} isResponsive={false}>
      <span>List</span>
      <WfoSeparator orientation="vertical" />
      <span>Grid</span>
      <WfoSeparator orientation="vertical" />
      <span>Table</span>
    </WfoFlexGroup>
  ),
};

const spacings = [
  { label: 'No space', className: styles.noSpace },
  { label: '8px (space 100)', className: styles.space100 },
  { label: '12px (space 150)', className: styles.space150 },
  { label: '16px (default)' },
];

export const Spacing: Story = {
  decorators: [withColumn],
  render: () => (
    <>
      {spacings.map(({ label, className }) => (
        <div key={label} className={styles.example}>
          <span>{label}</span>
          <WfoSeparator className={className} />
          <span>Text below</span>
        </div>
      ))}
    </>
  ),
};
