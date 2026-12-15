import React from 'react';

import { AddonPanel } from 'storybook/internal/components';
import { addons, types } from 'storybook/manager-api';

import { StylesPanel } from './tokenPanel/StylesPanel';
import { TokenPanel } from './tokenPanel/TokenPanel';
import { STYLES_PANEL_ADDON_ID, TOKEN_PANEL_ADDON_ID } from './tokenPanel/tokenPanelApi';

// The addon panel opens on the right, next to the story, like a design tool's inspector.
addons.setConfig({ panelPosition: 'right' });

addons.register(TOKEN_PANEL_ADDON_ID, () => {
  addons.add(TOKEN_PANEL_ADDON_ID, {
    type: types.PANEL,
    title: 'Design tokens',
    render: ({ active }) => (
      <AddonPanel active={Boolean(active)}>
        <TokenPanel />
      </AddonPanel>
    ),
  });
});

addons.register(STYLES_PANEL_ADDON_ID, () => {
  addons.add(STYLES_PANEL_ADDON_ID, {
    type: types.PANEL,
    title: 'Component styles',
    render: ({ active }) => (
      <AddonPanel active={Boolean(active)}>
        <StylesPanel />
      </AddonPanel>
    ),
  });
});
