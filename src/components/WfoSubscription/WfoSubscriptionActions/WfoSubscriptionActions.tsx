import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiButton, EuiButtonIcon, EuiLoadingSpinner, EuiTitle, EuiToolTip } from '@elastic/eui';

import {
  PATH_START_NEW_TASK,
  PATH_START_NEW_WORKFLOW,
  PATH_SUBSCRIPTIONS,
  WfoInSyncField,
  WfoPopover,
  useOptionalWfoMenu,
} from '@/components';
import { getActionItemsByTarget } from '@/components/WfoSubscription';
import { WfoSubscriptionActionsMenuItem } from '@/components/WfoSubscription/WfoSubscriptionActions/WfoSubscriptionActionsMenuItem';
import { WfoSubscriptionActionsMenuStatusItem } from '@/components/WfoSubscription/WfoSubscriptionActions/WfoSubscriptionActionsMenuStatusItem';
import { useActiveProcess } from '@/components/WfoSubscription/WfoSubscriptionActions/utils';
import { PolicyResource } from '@/configuration/policy-resources';
import { useOrchestratorTheme, usePolicy } from '@/hooks';
import { WfoDotsHorizontal } from '@/icons/WfoDotsHorizontal';
import { useGetSubscriptionActionsQuery, useGetSubscriptionDetailQuery, useStartProcessMutation } from '@/rtk';
import { SubscriptionAction, WorkflowTarget } from '@/types';

type MenuBlockProps = {
  title: string;
};
const MenuBlock: FC<MenuBlockProps> = ({ title }) => (
  <EuiTitle size="xxxs">
    <h3>{title}</h3>
  </EuiTitle>
);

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
  const { theme } = useOrchestratorTheme();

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
  const { data: subscriptionActions, isLoading: subscriptionActionsIsLoading } = useGetSubscriptionActionsQuery(
    { subscriptionId },
    { skip: disableQuery },
  );
  const [startProcess] = useStartProcessMutation();

  const { data: subscriptionDetail, isLoading: subscriptionDetailIsLoading } = useGetSubscriptionDetailQuery(
    {
      subscriptionId,
    },
    { skip: !isPopoverOpen && compactMode, refetchOnMountOrArgChange: true },
  );

  const processes = subscriptionDetail?.subscription?.processes?.page;
  const { hasActiveProcess, isCompleted, setProcessId } = useActiveProcess(processes);

  const buttonIsLoading = isCompleted ? !isCompleted : hasActiveProcess;

  const onButtonClick = () => setPopover(!isPopoverOpen);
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
      <EuiButtonIcon
        iconType={() =>
          buttonIsLoading ? <EuiLoadingSpinner /> : <WfoDotsHorizontal color={theme.colors.textDisabled} />
        }
        onClick={onButtonClick}
        aria-label="Row context menu"
        isLoading={isLoading}
      />
    : <EuiToolTip position="top" content={noActionItems ? t('noAllowedActions') : undefined}>
        <EuiButton
          iconType="chevronSingleDown"
          iconSide="right"
          onClick={onButtonClick}
          isLoading={isLoading}
          disabled={noActionItems}
        >
          {t('actions')}
        </EuiButton>
      </EuiToolTip>;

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

  const silentlyStartAction = (actionName: string) => {
    startProcess({
      workflowName: actionName,
      userInputs: [
        {
          subscription_id: subscriptionId,
        },
      ],
    })
      .unwrap()
      .then((response) => {
        if (response?.id) {
          setProcessId(response.id);
        }
      })
      .catch((error) => {
        console.error(`Failed to start action:`, error);
      })
      .finally(() => {
        closePopover();
      });
  };

  const handleActionClick = (actionName: string, compactMode: boolean, isTask: boolean = false) => {
    if (compactMode) {
      silentlyStartAction(actionName);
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
            allowedValidateActionItems,
            WorkflowTarget.VALIDATE,
            (actionName) => handleActionClick(actionName, compactMode, true),
            buttonIsLoading,
          )}
        </>
      : <WfoSubscriptionActionsMenuStatusItem message={t('noTasks')} target={WorkflowTarget.VALIDATE} />}

      {allowedReconcileActionItems.length > 0 && (
        <>
          {!compactMode && <MenuBlock title={t('reconcile')} />}
          {renderMenuItems(
            allowedReconcileActionItems.map((subscriptionAction) =>
              buttonIsLoading && !subscriptionAction.reason ?
                { ...subscriptionAction, reason: 'subscription.running_process' }
              : subscriptionAction,
            ),
            WorkflowTarget.RECONCILE,
            (actionName) => handleActionClick(actionName, compactMode, false),
            buttonIsLoading,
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

  const MenuItemsList = () => (compactMode ? compactItems : fullItems);
  const isMenuLoading =
    subscriptionActionsIsLoading || (compactMode && subscriptionDetailIsLoading) || isLoading || false;

  if (menu) {
    return isMenuLoading ? <EuiLoadingSpinner /> : <MenuItemsList />;
  }

  return (
    <WfoPopover
      id={'subscriptionActionPopover'}
      isLoading={isMenuLoading}
      button={button}
      PopoverContent={MenuItemsList}
      isPopoverOpen={isPopoverOpen}
      closePopover={() => setPopover(false)}
    />
  );
};
