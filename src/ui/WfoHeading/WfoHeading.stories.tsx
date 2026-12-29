import React from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withColumn } from '@/storybook/decorators';

import { WfoHeading } from './WfoHeading';

const levels = [1, 2, 3, 4, 5, 6] as const;

const meta: Meta<typeof WfoHeading> = {
  title: 'Design system/Heading',
  component: WfoHeading,
  args: { level: 2, children: 'Active workflows' },
  argTypes: {
    level: { control: 'inline-radio', options: levels },
    appearanceLevel: { control: 'inline-radio', options: levels },
  },
};
export default meta;

type Story = StoryObj<typeof WfoHeading>;

/** Change `level` and `appearanceLevel` in the controls. */
export const Default: Story = {};

/** Every level with its own look. */
export const AllLevels: Story = {
  decorators: [withColumn],
  render: () => (
    <>
      {levels.map((level) => (
        <WfoHeading key={level} level={level}>
          Heading level {level}
        </WfoHeading>
      ))}
    </>
  ),
};

/** An h2 for the page outline that looks like a level 4 heading, as in a summary card. */
export const OtherAppearance: Story = {
  args: { level: 2, appearanceLevel: 4 },
};
