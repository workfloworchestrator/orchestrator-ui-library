import React, { FC, useContext, useState } from 'react';

import { useTranslations } from 'next-intl';

import { WfoRowAction, WfoRowActionsMenu } from '@/components';
import { PolicyResource } from '@/configuration/policy-resources';
import { ConfirmationDialogContext } from '@/contexts';
import { useCheckEngineStatus, useOrchestratorTheme, usePolicy } from '@/hooks';
import { WfoCode, WfoRefresh } from '@/icons';
import { useRetryProcessMutation } from '@/rtk/endpoints/processDetail';
import { ProcessRetryableStatuses } from '@/types';
import { listIncludesStatus } from '@/utils';

import { WfoProcessListDeltaModal, hasProcessDelta } from './WfoProcessListDeltaModal';
import type { ProcessListItem } from './WfoProcessesList';

// One rule for "can this row be retried"
export const useIsProcessRetryAllowed = () => {
  const { isAllowed } = usePolicy();

  return ({ lastStatus, userPermissions }: ProcessListItem) =>
    isAllowed(PolicyResource.PROCESS_RETRY)
    && userPermissions?.retryAllowed === true
    && listIncludesStatus(ProcessRetryableStatuses, lastStatus);
};

// The retry item for a row's "..." menu, or nothing when the row cannot be retried
export const useProcessRetryAction = () => {
  const t = useTranslations('processes.detail');
  const { theme } = useOrchestratorTheme();
  const { showConfirmDialog } = useContext(ConfirmationDialogContext);
  const { isEngineRunningNow } = useCheckEngineStatus();
  const isProcessRetryAllowed = useIsProcessRetryAllowed();
  const [retryProcess] = useRetryProcessMutation();

  return (processListItem: ProcessListItem): WfoRowAction | undefined => {
    if (!isProcessRetryAllowed(processListItem)) {
      return undefined;
    }

    const { processId, workflowName, isTask } = processListItem;

    return {
      id: 'retry',
      label: t('retry'),
      icon: <WfoRefresh color={theme.colors.textPrimary} />,
      onClick: async () => {
        if (!(await isEngineRunningNow())) {
          return;
        }

        showConfirmDialog({
          question: t(isTask ? 'retryTaskQuestion' : 'retryWorkflowQuestion', { workflowName }),
          onConfirm: () => retryProcess({ processId }),
        });
      },
    };
  };
};

// All actions of a workflow or task row: the menu items, and the delta modal they can open
export const useProcessListRowActions = () => {
  const t = useTranslations('processes.steps');
  const { theme } = useOrchestratorTheme();
  const getRetryAction = useProcessRetryAction();
  const [deltaProcessId, setDeltaProcessId] = useState<string>();

  const getRowActions = (processListItem: ProcessListItem): WfoRowAction[] => {
    const retryAction = getRetryAction(processListItem);
    const deltaAction: WfoRowAction | undefined =
      hasProcessDelta(processListItem) ?
        {
          id: 'delta',
          label: t('showDelta'),
          icon: <WfoCode color={theme.colors.textPrimary} />,
          onClick: () => setDeltaProcessId(processListItem.processId),
        }
      : undefined;

    return [retryAction, deltaAction].filter((rowAction): rowAction is WfoRowAction => rowAction !== undefined);
  };

  const rowActionsModal = deltaProcessId && (
    <WfoProcessListDeltaModal processId={deltaProcessId} onClose={() => setDeltaProcessId(undefined)} />
  );

  return { getRowActions, rowActionsModal };
};

type WfoProcessListActionsProps = {
  processListItem: ProcessListItem;
};

/**
 * @deprecated Tables now have one "..." menu. Pass `getRowActions` from `useProcessListRowActions`
 * to `WfoAdvancedTable` instead.
 */
export const WfoProcessListActions: FC<WfoProcessListActionsProps> = ({ processListItem }) => {
  const getRetryAction = useProcessRetryAction();
  const retryAction = getRetryAction(processListItem);

  return <WfoRowActionsMenu actions={retryAction ? [retryAction] : []} />;
};
