import React from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { ThemeBuilder } from './ThemeBuilder';

const meta: Meta<typeof ThemeBuilder> = {
  title: 'Design tokens/Theme builder',
  component: ThemeBuilder,
  // The tokens are set on <html>, so a Docs page with many stories would mix them.
  tags: ['!autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Change the 4 base tokens, then copy the CSS for your own file. The preview follows the color mode of the toolbar.',
      },
    },
  },
};
export default meta;

/** A warning shows when a primary color has less than 4.5:1 contrast. */
export const Default: StoryObj<typeof ThemeBuilder> = { render: () => <ThemeBuilder /> };
