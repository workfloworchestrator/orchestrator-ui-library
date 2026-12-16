import React, { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withMaxWidth } from '@/storybook/decorators';

import { WfoSearchInput, WfoSearchInputProps } from './WfoSearchInput';

const meta: Meta<typeof WfoSearchInput> = {
  title: 'Design system/Search input',
  component: WfoSearchInput,
  decorators: [withMaxWidth(320)],
  args: {
    placeholder: 'Search...',
    clearLabel: 'Clear search input',
  },
  argTypes: {
    render: { control: false },
    clearRender: { control: false },
  },
};
export default meta;

type Story = StoryObj<typeof WfoSearchInput>;

const ControlledSearchField = ({ initialValue = '', ...props }: WfoSearchInputProps & { initialValue?: string }) => {
  const [value, setValue] = useState(initialValue);
  return (
    <WfoSearchInput
      {...props}
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onClear={() => setValue('')}
    />
  );
};

/** Type to show the clear button. It empties the field and puts the focus back in it. */
export const Playground: Story = {
  render: (args) => <ControlledSearchField {...args} />,
};

/** With a value, the clear button shows. */
export const WithValue: Story = {
  render: (args) => <ControlledSearchField {...args} initialValue="core link" />,
};
