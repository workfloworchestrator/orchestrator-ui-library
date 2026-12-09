import React, { FC, useContext } from 'react';

import { useTranslations } from 'next-intl';

import { WfoMenu, WfoMenuItem, useWfoMenu } from '@/components';
import { PolicyResource } from '@/configuration/policy-resources';
import { ConfirmationDialogContext } from '@/contexts';
import { useCheckEngineStatus, usePolicy } from '@/hooks';
import { WfoCode, WfoRefresh } from '@/icons';
import { useRetryProcessMutation } from '@/rtk/endpoints/processDetail';

import { WfoProcessListDeltaModal, hasProcessDelta } from './WfoProcessListDeltaModal';
import type { ProcessListItem } from './WfoProcessesList';
import { isProcessRetryable } from './utils';

type WfoProcessListRowActionsProps = {
  processListItem: ProcessListItem;
};
type WfoProcessRetryMenuItemProps = WfoProcessListRowActionsProps;
type WfoProcessDeltaMenuItemProps = WfoProcessListRowActionsProps;
type WfoProcessListActionsProps = WfoProcessListRowActionsProps;

// One rule for "can this row be retried"
export const useIsProcessRetryAllowed = () => {
  const { isAllowed } = usePolicy();

  return (processListItem: ProcessListItem) =>
    isAllowed(PolicyResource.PROCESS_RETRY) && isProcessRetryable(processListItem);
};

// Renders nothing when the row cannot be retried
export const WfoProcessRetryMenuItem: FC<WfoProcessRetryMenuItemProps> = ({ processListItem }) => {
  const t = useTranslations('processes.detail');
  const { showConfirmDialog } = useContext(ConfirmationDialogContext);
  const { isEngineRunningNow } = useCheckEngineStatus();
  const isProcessRetryAllowed = useIsProcessRetryAllowed();
  const [retryProcess] = useRetryProcessMutation();

  if (!isProcessRetryAllowed(processListItem)) {
    return null;
  }

  const { processId, workflowName, isTask } = processListItem;

  const handleRetryClick = async () => {
    if (!(await isEngineRunningNow())) {
      return;
    }

    showConfirmDialog({
      question: t(isTask ? 'retryTaskQuestion' : 'retryWorkflowQuestion', { workflowName }),
      onConfirm: () => retryProcess({ processId }),
    });
  };

  return (
    <WfoMenuItem icon={WfoRefresh} onClick={handleRetryClick}>
      {t('retry')}
    </WfoMenuItem>
  );
};

// Renders nothing when the row has no subscription delta
export const WfoProcessDeltaMenuItem: FC<WfoProcessDeltaMenuItemProps> = ({ processListItem }) => {
  const t = useTranslations('processes.steps');
  const { openModal, closeModal } = useWfoMenu();

  if (!hasProcessDelta(processListItem)) {
    return null;
  }

  const handleShowDeltaClick = () =>
    openModal(<WfoProcessListDeltaModal processId={processListItem.processId} onClose={closeModal} />);

  return (
    <WfoMenuItem icon={WfoCode} onClick={handleShowDeltaClick}>
      {t('showDelta')}
    </WfoMenuItem>
  );
};

// All "..." menu items of a workflow or task row
export const WfoProcessListRowActions: FC<WfoProcessListRowActionsProps> = ({ processListItem }) => (
  <>
    <WfoProcessRetryMenuItem processListItem={processListItem} />
    <WfoProcessDeltaMenuItem processListItem={processListItem} />
  </>
);

/**
 * @deprecated Tables now have one "..." menu. Pass `renderRowActions` with `WfoProcessListRowActions`
 * to `WfoAdvancedTable` instead.
 */
export const WfoProcessListActions: FC<WfoProcessListActionsProps> = ({ processListItem }) => {
  const isProcessRetryAllowed = useIsProcessRetryAllowed();

  if (!isProcessRetryAllowed(processListItem)) {
    return null;
  }

  return (
    <WfoMenu>
      <WfoProcessRetryMenuItem processListItem={processListItem} />
    </WfoMenu>
  );
};
