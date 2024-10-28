import React from 'react';

import {
    EuiContextMenuPanelItemDescriptor,
    EuiLoadingSpinner,
} from '@elastic/eui';

export const loadingActionsPanel: EuiContextMenuPanelItemDescriptor = {
    name: 'Loading actions...',
    disabled: true,
    icon: <EuiLoadingSpinner />,
};

export const noActionsAvailablePanel: EuiContextMenuPanelItemDescriptor = {
    name: 'No actions available',
    disabled: true,
};

// Todo: add translation handler here and convert above consts to functions returning translated items
export const getContextMenuItems = (
    isLoading: boolean,
    menuItems: EuiContextMenuPanelItemDescriptor[],
): EuiContextMenuPanelItemDescriptor[] => {
    if (isLoading) {
        return [loadingActionsPanel];
    }

    if (menuItems.length === 0) {
        return [noActionsAvailablePanel];
    }

    return menuItems;
};
