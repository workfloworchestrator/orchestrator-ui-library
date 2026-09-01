import React, { FC, useContext } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiContextMenuPanelDescriptor,
    EuiContextMenuPanelItemDescriptor,
} from '@elastic/eui';
import {
    ConfirmationDialogContext,
    PolicyResource,
    SubscriptionAction,
    ToastTypes,
    WfoRowContextMenu,
    WfoWrench,
    WorkflowTarget,
    flattenArrayProps,
    getActionItemsByTarget,
    toOptionalArrayEntry,
    useLazyGetSubscriptionActionsQuery,
    usePolicy,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useSetSubscriptionInMaintenanceModeMutation } from '@/rtk';
import { OrchestratorWorkflow } from '@/types';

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
    const t = useTranslations('nms.chassis.detail.ports.actionsContextMenu');

    const { showConfirmDialog } = useContext(ConfirmationDialogContext);
    const { showToastMessage } = useShowToastMessage();
    const { isAllowed } = usePolicy();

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
                    t('maintenanceMode.success.text', {
                        updatedStatus: updatedIsInMaintenanceMode
                            ? t('maintenanceMode.success.enabled')
                            : t('maintenanceMode.success.disabled'),
                        workflowId: id,
                    }),
                    t('maintenanceMode.success.title'),
                );
            })
            .catch((error) => {
                showToastMessage(
                    ToastTypes.ERROR,
                    error?.data?.detail
                        ? error.data.detail
                        : t('maintenanceMode.error.text'),
                    t('maintenanceMode.error.title'),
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
            question: t('maintenanceMode.question', {
                updatedStatus: updatedIsInMaintenanceMode
                    ? t('maintenanceMode.success.enabled')
                    : t('maintenanceMode.success.disabled'),
            }),
            onConfirm: () => setInMaintenanceMode(updatedIsInMaintenanceMode),
        });
    };

    const modifyActions = getActionItemsByTarget(
        WorkflowTarget.MODIFY,
        subscriptionActions,
    );

    const subscriptionMaintenanceAction: SubscriptionAction | undefined =
        modifyActions.find(
            (action) =>
                action.name ===
                OrchestratorWorkflow.MODIFY_CORE_LINK_MAINTENANCE,
        );

    const maintenanceModeOptionIsDisabled =
        isFetchingActions ||
        isErrorFetchingActions ||
        subscriptionMaintenanceAction?.reason !== undefined;

    const getTooltipContentForSubscriptionAction = (
        isAllowedToPerformAction: boolean,
        subscriptionAction?: SubscriptionAction,
    ) => {
        if (!isAllowedToPerformAction) {
            return t('notAuthorized');
        }

        return (
            subscriptionAction?.reason &&
            tActions(
                subscriptionAction.reason,
                flattenArrayProps(subscriptionAction),
            )
        );
    };

    const actions: EuiContextMenuPanelItemDescriptor[] = [
        ...toOptionalArrayEntry(
            {
                name: isInMaintenanceMode
                    ? t('maintenanceMode.disable')
                    : t('maintenanceMode.enable'),
                icon: <WfoWrench width={16} height={16} />,
                disabled: maintenanceModeOptionIsDisabled,
                toolTipContent: getTooltipContentForSubscriptionAction(
                    isAllowed(
                        PolicyResource.SUBSCRIPTION_MODIFY + subscriptionId,
                    ),
                    subscriptionMaintenanceAction,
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
