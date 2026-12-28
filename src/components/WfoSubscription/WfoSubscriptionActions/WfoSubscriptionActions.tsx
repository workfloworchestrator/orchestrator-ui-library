import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiLoadingSpinner, EuiTitle } from '@elastic/eui';

import {
  PATH_START_NEW_TASK,
  PATH_START_NEW_WORKFLOW,
  PATH_SUBSCRIPTIONS,
  WfoInSyncField,
  useOptionalWfoMenu,
} from '@/components';
import { getActionItemsByTarget } from '@/components/WfoSubscription';
import { WfoSubscriptionActionsMenuItem } from '@/components/WfoSubscription/WfoSubscriptionActions/WfoSubscriptionActionsMenuItem';
import { WfoSubscriptionActionsMenuStatusItem } from '@/components/WfoSubscription/WfoSubscriptionActions/WfoSubscriptionActionsMenuStatusItem';
import { getSubscriptionActionStyles } from '@/components/WfoSubscription/WfoSubscriptionActions/styles';
import {
  getActionTargetOfWorkflow,
  useRunningWorkflowName,
} from '@/components/WfoSubscription/WfoSubscriptionActions/utils';
import { PolicyResource } from '@/configuration/policy-resources';
import { useOrchestratorTheme, usePolicy, useWithOrchestratorTheme } from '@/hooks';
import { WfoChevronDown } from '@/icons/WfoChevronDown';
import { WfoDotsHorizontal } from '@/icons/WfoDotsHorizontal';
import {
  useGetSubscriptionActionsQuery,
  useGetSubscriptionDetailQuery,
  useStartSubscriptionProcessWithOptimisticUpdateMutation,
} from '@/rtk';
import { SubscriptionAction, WorkflowTarget } from '@/types';
import { WfoButton, WfoPopoverPopup, WfoPopoverRoot, WfoPopoverTrigger, WfoSpinner, WfoTooltip } from '@/ui';

type MenuBlockProps = {
  title: string;
};
const MenuBlock: FC<MenuBlockProps> = ({ title }) => (
  <EuiTitle size="xxxs">
    <h3>{title}</h3>
  </EuiTitle>
);

const RowMenuDotsIcon = () => {
  const { theme } = useOrchestratorTheme();
  return <WfoDotsHorizontal color={theme.colors.textDisabled} />;
};

export type WfoSubscriptionActionsProps = {
  subscriptionId: string;
  isLoading?: boolean;
  compactMode?: boolean;
  subscriptionPath?: string;
};

export const WfoSubscriptionActions: FC<WfoSubscriptionActionsProps> = ({
  subscriptionId,
  isLoading,
  compactMode: isCompactModeRequested = false,
  subscriptionPath = PATH_SUBSCRIPTIONS,
}) => {
  const t = useTranslations('subscriptions.detail.actions');
  const { menuLoadingStyle } = useWithOrchestratorTheme(getSubscriptionActionStyles);

  // Inside a table row's "..." menu (WfoMenu) these are only the compact items: that menu is the popover.
  // It stays open after an action starts, so the item can show the running process.
  const menu = useOptionalWfoMenu();
  const compactMode = isCompactModeRequested || menu !== undefined;
  const [isOwnPopoverOpen, setOwnPopover] = useState<boolean>(false);
  const isPopoverOpen = menu ? true : isOwnPopoverOpen;
  const setPopover = (isOpen: boolean) => {
    if (!menu) {
      setOwnPopover(isOpen);
    }
  };
  const router = useRouter();
  const disableQuery = isLoading || (!isPopoverOpen && compactMode);
  const { isAllowed } = usePolicy();
  const { data: subscriptionActions, isLoading: isSubscriptionActionsLoading } = useGetSubscriptionActionsQuery(
    { subscriptionId },
    { skip: disableQuery },
  );
  const [startSubscriptionProcessWithOptimisticUpdate] = useStartSubscriptionProcessWithOptimisticUpdateMutation();

  const { data: subscriptionDetail, isLoading: isSubscriptionDetailLoading } = useGetSubscriptionDetailQuery(
    {
      subscriptionId,
    },
    { skip: !isPopoverOpen && compactMode, refetchOnMountOrArgChange: true },
  );

  const { runningWorkflowName, isLoading: isRunningWorkflowLoading } = useRunningWorkflowName(subscriptionId, {
    skip: !isPopoverOpen,
  });
  const hasRunningProcess = runningWorkflowName !== undefined;
  const runningTarget = getActionTargetOfWorkflow(runningWorkflowName, subscriptionActions);
  const isValidateRunning = runningTarget === WorkflowTarget.VALIDATE;
  const isReconcileRunning = runningTarget === WorkflowTarget.RECONCILE;

  const toBlockedByRunningProcess = (actionItems: SubscriptionAction[], target: WorkflowTarget) =>
    hasRunningProcess && runningTarget !== target ?
      actionItems.map((subscriptionAction) =>
        subscriptionAction.reason ? subscriptionAction : (
          { ...subscriptionAction, reason: 'subscription.running_process' }
        ),
      )
    : actionItems;

  const closePopover = () => setPopover(false);

  const { SUBSCRIPTION_VALIDATE, SUBSCRIPTION_RECONCILE, SUBSCRIPTION_MODIFY, SUBSCRIPTION_TERMINATE, SET_IN_SYNC } =
    PolicyResource;

  const validateActionItems = getActionItemsByTarget(WorkflowTarget.VALIDATE, subscriptionActions);
  const reconcileActionItems = getActionItemsByTarget(WorkflowTarget.RECONCILE, subscriptionActions);
  const modifyActionItems = getActionItemsByTarget(WorkflowTarget.MODIFY, subscriptionActions);
  const terminateActionItems = getActionItemsByTarget(WorkflowTarget.TERMINATE, subscriptionActions);

  const allowedValidateActionItems = isAllowed(SUBSCRIPTION_VALIDATE + subscriptionId) ? validateActionItems : [];
  const allowedReconcileActionItems = isAllowed(SUBSCRIPTION_RECONCILE + subscriptionId) ? reconcileActionItems : [];
  const allowedModifyActionItems = isAllowed(SUBSCRIPTION_MODIFY + subscriptionId) ? modifyActionItems : [];
  const allowedTerminateActionItems = isAllowed(SUBSCRIPTION_TERMINATE + subscriptionId) ? terminateActionItems : [];

  const noActionItems = !(
    allowedValidateActionItems.length > 0
    || allowedReconcileActionItems.length > 0
    || allowedModifyActionItems.length > 0
    || allowedTerminateActionItems.length > 0
    || (isAllowed(SET_IN_SYNC) && compactMode && subscriptionDetail)
  );

  const button =
    compactMode ?
      <WfoButton
        variant="ghost"
        size="xsmall"
        icon={hasRunningProcess ? <WfoSpinner label="" /> : <RowMenuDotsIcon />}
        aria-label="Row context menu"
        isLoading={isLoading}
      />
    : <WfoButton
        variant="secondary"
        icon={<WfoChevronDown color="currentColor" />}
        iconPosition="end"
        isLoading={isLoading}
        disabled={noActionItems}
      >
        {t('actions')}
      </WfoButton>;

  const popoverTrigger = <WfoPopoverTrigger render={button} />;
  const showNoActionsTooltip = !compactMode && noActionItems;

  const redirectToUrl = (actionName: string, isTask: boolean = false) => {
    const path = isTask ? PATH_START_NEW_TASK : PATH_START_NEW_WORKFLOW;

    const url = {
      pathname: `${path}/${actionName}`,
      query: {
        subscriptionId,
      },
    };
    router.push(url);
  };

  const optimisticallyStartAction = (actionName: string) => {
    startSubscriptionProcessWithOptimisticUpdate({ subscriptionId, workflowName: actionName })
      .unwrap()
      .catch((error) => {
        console.error(`Failed to start action:`, error);
      })
      .finally(() => {
        closePopover();
      });
  };

  const handleActionClick = (actionName: string, compactMode: boolean, isTask: boolean = false) => {
    if (compactMode) {
      optimisticallyStartAction(actionName);
    } else {
      redirectToUrl(actionName, isTask);
    }
  };

  const renderMenuItems = (
    actionItems: SubscriptionAction[],
    target: WorkflowTarget,
    onClick: (actionName: string) => void,
    isLoading?: boolean,
  ) =>
    actionItems.map((subscriptionAction, index) => (
      <WfoSubscriptionActionsMenuItem
        key={`${target}_${index}`}
        subscriptionAction={subscriptionAction}
        target={target}
        setPopover={setPopover}
        subscriptionPath={subscriptionPath}
        onClick={() => onClick(subscriptionAction.name)}
        isLoading={isLoading}
      />
    ));

  const compactItems = (
    <>
      {allowedValidateActionItems.length > 0 ?
        <>
          {!compactMode && <MenuBlock title={t('tasks')} />}
          {renderMenuItems(
            toBlockedByRunningProcess(allowedValidateActionItems, WorkflowTarget.VALIDATE),
            WorkflowTarget.VALIDATE,
            (actionName) => handleActionClick(actionName, compactMode, true),
            isValidateRunning,
          )}
        </>
      : <WfoSubscriptionActionsMenuStatusItem message={t('noTasks')} target={WorkflowTarget.VALIDATE} />}

      {allowedReconcileActionItems.length > 0 && (
        <>
          {!compactMode && <MenuBlock title={t('reconcile')} />}
          {renderMenuItems(
            toBlockedByRunningProcess(allowedReconcileActionItems, WorkflowTarget.RECONCILE),
            WorkflowTarget.RECONCILE,
            (actionName) => handleActionClick(actionName, compactMode, false),
            isReconcileRunning,
          )}
        </>
      )}

      {isAllowed(SET_IN_SYNC) && compactMode && subscriptionDetail && (
        <div>
          <WfoInSyncField
            compactMode={true}
            subscriptionDetail={subscriptionDetail?.subscription}
            setPopover={setPopover}
          />
        </div>
      )}
    </>
  );

  const fullItems = (
    <>
      {allowedModifyActionItems.length > 0 ?
        <>
          <MenuBlock title={t('modify')} />
          {renderMenuItems(allowedModifyActionItems, WorkflowTarget.MODIFY, (actionName) => redirectToUrl(actionName))}
        </>
      : <WfoSubscriptionActionsMenuStatusItem message={t('noModify')} target={WorkflowTarget.MODIFY} />}
      {compactItems}
      {allowedTerminateActionItems.length > 0 ?
        <>
          <MenuBlock title={t('terminate')} />
          {renderMenuItems(allowedTerminateActionItems, WorkflowTarget.TERMINATE, (actionName) =>
            redirectToUrl(actionName),
          )}
        </>
      : <WfoSubscriptionActionsMenuStatusItem message={t('noTerminate')} target={WorkflowTarget.TERMINATE} />}
    </>
  );

  const menuItems = compactMode ? compactItems : fullItems;
  const isSetInSyncLoading = compactMode && isSubscriptionDetailLoading;
  const menuLoadingStates = [isLoading, isSubscriptionActionsLoading, isRunningWorkflowLoading, isSetInSyncLoading];
  const isMenuLoading = menuLoadingStates.some(Boolean);

  if (menu) {
    return isMenuLoading ?
        <div css={menuLoadingStyle}>
          <EuiLoadingSpinner size="m" />
        </div>
      : menuItems;
  }

  return (
    <WfoPopoverRoot open={isPopoverOpen} onOpenChange={setPopover}>
      {showNoActionsTooltip ?
        <div>
          <WfoTooltip side="top" tooltipContent={t('noAllowedActions')}>
            {popoverTrigger}
          </WfoTooltip>
        </div>
      : popoverTrigger}
      <WfoPopoverPopup align="start" padding={100} aria-label={t('actions')}>
        {isMenuLoading ?
          <EuiLoadingSpinner />
        : menuItems}
      </WfoPopoverPopup>
    </WfoPopoverRoot>
  );
};
