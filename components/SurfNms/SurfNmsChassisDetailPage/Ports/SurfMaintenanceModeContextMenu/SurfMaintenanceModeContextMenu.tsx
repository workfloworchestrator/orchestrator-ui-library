import React, { FC, useContext } from 'react';

import { useTranslations } from 'next-intl';

import { EuiContextMenuPanelDescriptor } from '@elastic/eui';
import { EuiContextMenuPanelItemDescriptor } from '@elastic/eui/src/components/context_menu/context_menu';
import {
    ConfirmationDialogContext,
    SubscriptionAction,
    ToastTypes,
    WfoRowContextMenu,
    WfoWrench,
    flattenArrayProps,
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
    const tActions = useTranslations('subscriptions.detail.actions');
    const t = useTranslations(
        'nms.chassis.detail.ports.actionsContextMenu.maintenanceMode',
    );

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
                    t('success.text'),
                    t('success.title'),
                );
            })
            .catch((error) => {
                showToastMessage(
                    ToastTypes.ERROR,
                    error?.data?.detail ? error.data.detail : t('error.text'),
                    t('error.title'),
                );
                console.error(
                    `Error setting maintenance mode to ${!updateIsInMaintenanceMode}`,
                    error,
                );
            });
    };

    const toggleMaintenanceMode = (isCurrentlyInMaintenanceMode: boolean) => {
        showConfirmDialog({
            question: t('question'),
            onConfirm: () =>
                setInMaintenanceMode(!isCurrentlyInMaintenanceMode),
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

    const actions: EuiContextMenuPanelItemDescriptor[] = [
        ...toOptionalArrayEntry(
            {
                name: isInMaintenanceMode ? t('enable') : t('disable'),
                icon: <WfoWrench width={16} height={16} />,
                disabled: maintenanceModeOptionIsDisabled,
                toolTipContent:
                    subscriptionMaintenanceAction?.reason &&
                    tActions(
                        subscriptionMaintenanceAction.reason,
                        flattenArrayProps(subscriptionMaintenanceAction),
                    ),
                onClick: () => toggleMaintenanceMode(isInMaintenanceMode),
            },
            isAllowedToToggleMaintenanceMode &&
                subscriptionMaintenanceAction !== undefined,
        ),
    ];

    const panels: EuiContextMenuPanelDescriptor[] = [
        {
            id: 0,
            items: getContextMenuItems(isFetchingActions, actions, t),
        },
    ];

    return (
        <WfoRowContextMenu
            items={panels}
            onOpenContextMenu={() => getSubscriptionActions({ subscriptionId })}
        />
    );
};
