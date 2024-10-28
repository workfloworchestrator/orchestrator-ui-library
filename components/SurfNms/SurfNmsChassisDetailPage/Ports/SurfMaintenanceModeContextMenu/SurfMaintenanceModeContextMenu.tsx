import React, { FC, useContext } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiContextMenuPanelDescriptor,
    EuiContextMenuPanelItemDescriptor,
} from '@elastic/eui';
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

import { useSetSubscriptionInMaintenanceModeMutation } from '@/rtk';

import { getContextMenuItems } from './getContextMenuIItems';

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

    const setInMaintenanceMode = (updatedIsInMaintenanceMode: boolean) => {
        setSubscriptionInMaintenanceMode({
            subscriptionId,
            updatedIsInMaintenanceMode,
        })
            .unwrap()
            .then(({ id }) => {
                showToastMessage(
                    ToastTypes.SUCCESS,
                    t('success.text', {
                        updatedStatus: updatedIsInMaintenanceMode
                            ? t('success.enabled')
                            : t('success.disabled'),
                        workflowId: id,
                    }),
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
                    `Error setting maintenance mode to ${!updatedIsInMaintenanceMode}`,
                    error,
                );
            });
    };

    const toggleMaintenanceMode = (isCurrentlyInMaintenanceMode: boolean) => {
        const updatedIsInMaintenanceMode = !isCurrentlyInMaintenanceMode;
        showConfirmDialog({
            question: t('question', {
                updatedStatus: updatedIsInMaintenanceMode
                    ? t('success.enabled')
                    : t('success.disabled'),
            }),
            onConfirm: () => setInMaintenanceMode(updatedIsInMaintenanceMode),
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
                name: isInMaintenanceMode ? t('disable') : t('enable'),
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
