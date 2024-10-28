import React from 'react';

import {
    EuiContextMenuPanelItemDescriptor,
    EuiLoadingSpinner,
} from '@elastic/eui';

export const getLoadingActionsPanel: (
    translationHandler: (key: string) => string,
) => EuiContextMenuPanelItemDescriptor = (translationHandler) => ({
    name: translationHandler('loadingActions'),
    disabled: true,
    icon: <EuiLoadingSpinner />,
});

export const getNoActionsAvailablePanel: (
    translationHandler: (key: string) => string,
) => EuiContextMenuPanelItemDescriptor = (translationHandler) => ({
    name: translationHandler('noActionsAvailable'),
    disabled: true,
});

export const getContextMenuItems = (
    isLoading: boolean,
    menuItems: EuiContextMenuPanelItemDescriptor[],
    translationHandler: (key: string) => string,
): EuiContextMenuPanelItemDescriptor[] => {
    if (isLoading) {
        return [getLoadingActionsPanel(translationHandler)];
    }

    if (menuItems.length === 0) {
        return [getNoActionsAvailablePanel(translationHandler)];
    }

    return menuItems;
};
