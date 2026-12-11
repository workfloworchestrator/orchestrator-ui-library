import React from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { WfoChevronDown } from '@/icons';

import { WfoButton } from '../WfoButton';
import { WfoFlexGroup } from '../WfoFlex';
import { wfoSpaces } from '../space';
import { WfoPopoverPopup, WfoPopoverRoot, WfoPopoverTrigger } from './WfoPopover';

const meta: Meta<typeof WfoPopoverPopup> = {
  title: 'Design system/Popover',
  component: WfoPopoverPopup,
  subcomponents: { WfoPopoverRoot, WfoPopoverTrigger },
  args: { side: 'bottom', align: 'center', padding: 200 },
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
    padding: { control: 'inline-radio', options: wfoSpaces },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A panel that floats next to a trigger. Root holds the open state (`open`, `onOpenChange`), Trigger takes your button as `render`, Popup is the panel. Escape and a click outside close it. Built on Base UI Popover.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof WfoPopoverPopup>;

/** Change the side, alignment and padding in the controls. Click the button to open the popup. */
export const Playground: Story = {
  render: (args) => (
    <WfoPopoverRoot>
      <WfoPopoverTrigger render={<WfoButton>Open popover</WfoButton>} />
      <WfoPopoverPopup {...args} aria-label="Example popover">
        Some content in the popover.
      </WfoPopoverPopup>
    </WfoPopoverRoot>
  ),
};

/** A short list of actions, aligned with the end of the trigger. */
export const Actions: Story = {
  render: () => (
    <WfoPopoverRoot>
      <WfoPopoverTrigger
        render={
          <WfoButton
            variant="ghost"
            size="xsmall"
            icon={<WfoChevronDown width={18} height={18} color="currentColor" />}
            iconPosition="end"
          >
            Active
          </WfoButton>
        }
      />
      <WfoPopoverPopup align="end" aria-label="Product status">
        <WfoFlexGroup direction="column" alignItems="start" gap={0}>
          <WfoButton variant="ghost" size="xsmall">
            Active
          </WfoButton>
          <WfoButton variant="ghost" size="xsmall">
            Phase out
          </WfoButton>
          <WfoButton variant="ghost" size="xsmall">
            Pre production
          </WfoButton>
        </WfoFlexGroup>
      </WfoPopoverPopup>
    </WfoPopoverRoot>
  ),
};
