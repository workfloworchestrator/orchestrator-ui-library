import React, { FC } from 'react';

import type { EuiContextMenuPanelDescriptor } from '@elastic/eui';
import {
    WfoRowContextMenu,
    WfoWrench,
    useLazyGetSubscriptionActionsQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

export type SurfMaintenanceModeContextMenuProps = {
    subscriptionId: string;
    isInMaintenanceMode: boolean;
    isAllowedToToggleMaintenanceMode: boolean;
};

export const SurfMaintenanceModeContextMenu: FC<
    SurfMaintenanceModeContextMenuProps
> = ({
    subscriptionId,
    isInMaintenanceMode,
    isAllowedToToggleMaintenanceMode,
}) => {
    const [getSubscriptionActions, { data, isFetching }] =
        useLazyGetSubscriptionActionsQuery();

    const toggleMaintenanceMode = (isCurrentlyInMaintenanceMode: boolean) => {
        // Todo: implement service call
        console.log(
            `Setting maintenance mode to ${!isCurrentlyInMaintenanceMode}`,
        );
    };

    const maintenanceNotAllowedReason: string | undefined = data?.modify.find(
        (action) => {
            return action.name === 'modify_core_link_maintenance';
        },
    )?.reason;

    const maintenanceModeOptionIsDisabled =
        !isAllowedToToggleMaintenanceMode ||
        isFetching ||
        maintenanceNotAllowedReason !== undefined;

    // Todo: add translations
    const panels: EuiContextMenuPanelDescriptor[] = [
        {
            id: 0,
            items: [
                {
                    name: isInMaintenanceMode
                        ? 'Disable Maintenance Mode'
                        : 'Enable Maintenance Mode',
                    icon: <WfoWrench width={16} height={16} />,
                    disabled: maintenanceModeOptionIsDisabled,
                    onClick: () => toggleMaintenanceMode(isInMaintenanceMode),
                },
            ],
        },
    ];

    console.log({ data, maintenanceReason: maintenanceNotAllowedReason });

    return (
        <WfoRowContextMenu
            items={panels}
            onOpenContextMenu={() => getSubscriptionActions({ subscriptionId })}
        />
    );
};
