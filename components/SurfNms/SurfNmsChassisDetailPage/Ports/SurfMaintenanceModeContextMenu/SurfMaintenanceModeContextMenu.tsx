import React, { FC, useContext } from 'react';

import { EuiContextMenuPanelDescriptor } from '@elastic/eui';
import { EuiContextMenuPanelItemDescriptor } from '@elastic/eui/src/components/context_menu/context_menu';
import {
    ConfirmationDialogContext,
    SubscriptionAction,
    ToastTypes,
    WfoRowContextMenu,
    WfoWrench,
    toOptionalArrayEntry,
    useLazyGetSubscriptionActionsQuery,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getContextMenuItems } from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/SurfMaintenanceModeContextMenu/getContextMenuIItems';
import { useSetSubscriptionInMaintenanceModeMutation } from '@/rtk';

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
    const { showConfirmDialog } = useContext(ConfirmationDialogContext);
    const { showToastMessage } = useShowToastMessage();

    const [
        getSubscriptionActions,
        {
            data: subscriptionActions,
            isFetching: isFetchingActions,
            isError: isErrorFetchingActions,
        },
    ] = useLazyGetSubscriptionActionsQuery();
    const [setSubscriptionInMaintenanceMode] =
        useSetSubscriptionInMaintenanceModeMutation();

    const setInMaintenanceMode = (updateIsInMaintenanceMode: boolean) => {
        setSubscriptionInMaintenanceMode(subscriptionId)
            .unwrap()
            .then(() => {
                showToastMessage(
                    ToastTypes.SUCCESS,
                    'Todo-text-success',
                    'Todo-title-success',
                );
                console.log(
                    `Maintenance mode set to ${!updateIsInMaintenanceMode}`,
                );
            })
            .catch((error) => {
                showToastMessage(
                    ToastTypes.ERROR,
                    error?.data?.detail
                        ? error.data.detail
                        : 'Todo-text-failed',
                    'Todo-title-failed',
                );
                console.log(
                    `Error setting maintenance mode to ${!updateIsInMaintenanceMode}`,
                    error,
                );
            });
    };

    const toggleMaintenanceMode = (isCurrentlyInMaintenanceMode: boolean) => {
        showConfirmDialog({
            // Todo: add translations
            question: 'Some question?',
            onConfirm: () => {
                console.log(
                    `Some question confirmed -- Setting maintenance mode to ${!isCurrentlyInMaintenanceMode}`,
                );
                setInMaintenanceMode(!isCurrentlyInMaintenanceMode);
            },
        });
    };

    const subscriptionMaintenanceAction: SubscriptionAction | undefined =
        subscriptionActions?.modify.find((action) => {
            return action.name === 'modify_core_link_maintenance';
        });

    const maintenanceModeOptionIsDisabled =
        isFetchingActions ||
        isErrorFetchingActions ||
        subscriptionMaintenanceAction?.reason !== undefined;

    // Todo: add translations
    const actions: EuiContextMenuPanelItemDescriptor[] = [
        ...toOptionalArrayEntry(
            {
                name: isInMaintenanceMode
                    ? 'Disable Maintenance Mode'
                    : 'Enable Maintenance Mode',
                icon: <WfoWrench width={16} height={16} />,
                disabled: maintenanceModeOptionIsDisabled,
                toolTipContent: subscriptionMaintenanceAction?.reason, // todo there is a translation available (subscription detail)
                onClick: () => toggleMaintenanceMode(isInMaintenanceMode),
            },
            isAllowedToToggleMaintenanceMode &&
                subscriptionMaintenanceAction !== undefined,
        ),
    ];

    const panels: EuiContextMenuPanelDescriptor[] = [
        {
            id: 0,
            items: getContextMenuItems(isFetchingActions, actions),
        },
    ];

    console.log({ subscriptionActions, subscriptionMaintenanceAction });

    return (
        <WfoRowContextMenu
            items={panels}
            onOpenContextMenu={() => getSubscriptionActions({ subscriptionId })}
        />
    );
};
