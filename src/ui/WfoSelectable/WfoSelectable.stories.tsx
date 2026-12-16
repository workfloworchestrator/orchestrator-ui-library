import React, { useState } from 'react';

import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { WfoLockFilled, WfoPlusCircleFill } from '@/icons';
import { withMaxWidth } from '@/storybook/decorators';

import { WfoButton } from '../WfoButton';
import { WfoHighlight } from '../WfoHighlight';
import { WfoPopoverPopup, WfoPopoverRoot, WfoPopoverTrigger } from '../WfoPopover';
import { WfoToolTip } from '../WfoToolTip';
import { WfoSelectable, WfoSelectableProps } from './WfoSelectable';
import { WfoSelectableOption } from './selectableOptions';

const productOptions: WfoSelectableOption[] = [
  { label: 'Core', isGroupLabel: true },
  { label: 'core link' },
  { label: 'node Cisco' },
  { label: 'node Nokia', disabled: true },
  { label: 'Other', isGroupLabel: true },
  { label: 'ip service' },
  { label: 'L2VPN' },
  { label: 'Fast link', searchableLabel: 'Fast link core_link' },
];

const meta: Meta<typeof WfoSelectable<WfoSelectableOption>> = {
  title: 'Design system/Selectable',
  component: WfoSelectable,
  decorators: [withMaxWidth(320)],
  args: {
    options: productOptions,
    onOptionSelect: fn(),
    searchPlaceholder: 'Filter options',
    clearSearchLabel: 'Clear search input',
    emptyMessage: (searchValue: string) => `${searchValue} doesn't match any options`,
    maxHeight: 240,
  },
  argTypes: {
    options: { control: false },
    emptyMessage: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A search field above a list to choose one option from. The options are a flat list: an option with `isGroupLabel` starts a group. `renderOption` sets the content of an option, `filterOptions` replaces the search, `isPreFiltered` shows options that the server filtered. Built on the Base UI Combobox.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof WfoSelectable<WfoSelectableOption>>;

/** Type to filter. Use the arrow keys and Enter, or click, to choose an option. */
export const Playground: Story = {};

/** A disabled option with a lock and a tooltip that says why, like the New subscription button. */
export const DisabledWithTooltip: Story = {
  args: {
    renderOption: (option, searchValue) => {
      const label = <WfoHighlight text={option.label} search={searchValue} />;
      if (!option.disabled) return label;
      return (
        <WfoToolTip tooltipContent="Action disabled due to insufficient rights">
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span aria-hidden="true" style={{ display: 'inline-flex' }}>
              <WfoLockFilled />
            </span>
            {label}
          </span>
        </WfoToolTip>
      );
    },
  },
};

// Called as a function by Storybook, not as <InPopoverStory />, so the Docs code shows the real parts.
const InPopoverStory = (args: WfoSelectableProps<WfoSelectableOption>) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <WfoPopoverRoot open={isOpen} onOpenChange={setIsOpen}>
      <WfoPopoverTrigger
        render={<WfoButton icon={<WfoPlusCircleFill color="currentColor" />}>New subscription</WfoButton>}
      />
      <WfoPopoverPopup align="start" aria-label="New subscription">
        <WfoSelectable
          {...args}
          onOptionSelect={(option) => {
            setIsOpen(false);
            args.onOptionSelect(option);
          }}
        />
      </WfoPopoverPopup>
    </WfoPopoverRoot>
  );
};

/** In a popover, it works as a dropdown. The popover closes when you choose an option. */
export const InPopover: Story = { render: InPopoverStory };
