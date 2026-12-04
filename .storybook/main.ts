import { fileURLToPath } from 'node:url';

import type { StorybookConfig } from '@storybook/nextjs-vite';

import { tokenPanelServer } from './tokenPanel/tokenPanelServer.ts';

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    // Dev only: the token panel reads and saves src/tokens/source through this.
    plugins: [...(viteConfig.plugins ?? []), tokenPanelServer()],
    resolve: {
      ...viteConfig.resolve,
      // Same "@/*" alias as tsconfig.json
      alias: { ...viteConfig.resolve?.alias, '@': fileURLToPath(new URL('../src', import.meta.url)) },
    },
  }),
};

export default config;
