import React from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { WfoLockFilled } from '@/icons';
import { withRow } from '@/storybook/decorators';

import { WfoButton } from '../WfoButton';
import { WfoTooltip } from './WfoTooltip';

const meta: Meta<typeof WfoTooltip> = {
  title: 'Design system/Tooltip',
  component: WfoTooltip,
  args: { content: 'Action disabled due to insufficient rights', side: 'top', delay: 250 },
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'] },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Short extra text on hover and keyboard focus. Screen readers do not read it and touch screens do not show it, so never put text that people need only in a tooltip. Built on Base UI Tooltip.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof WfoTooltip>;

/** Hover the button, or move focus to it with Tab. */
export const Playground: Story = {
  render: (args) => (
    <WfoTooltip {...args}>
      <WfoButton variant="secondary">Hover me</WfoButton>
    </WfoTooltip>
  ),
};

/** On text that cannot get focus, such as a disabled option, the tooltip shows on hover only. */
export const OnText: Story = {
  decorators: [withRow],
  render: (args) => (
    <WfoTooltip {...args}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <span aria-hidden="true" style={{ display: 'inline-flex' }}>
          <WfoLockFilled />
        </span>
        core link
      </span>
    </WfoTooltip>
  ),
};
