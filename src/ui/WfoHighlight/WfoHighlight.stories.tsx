import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { WfoHighlight } from './WfoHighlight';

const meta: Meta<typeof WfoHighlight> = {
  title: 'Design system/Highlight',
  component: WfoHighlight,
  args: { text: 'CESNET BB core link', search: 'core' },
  parameters: {
    docs: {
      description: {
        component: 'Marks the first match of the search in a text, in any case.',
      },
    },
  },
};
export default meta;

/** Type in the search control to move the mark. */
export const Playground: StoryObj<typeof WfoHighlight> = {};
