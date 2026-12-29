import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLoadingSpinner } from '@elastic/eui';

import { WfoInformationModal } from '@/components';
import WfoDiff, { getSubscriptionDiffTexts } from '@/components/WfoDiff/WfoDiff';
import { useWithOrchestratorTheme } from '@/hooks';
import { useGetRawProcessDetailQuery } from '@/rtk/endpoints/processDetail';
import { WorkflowTarget } from '@/types';

import { getWfoProcessListDeltaStyles } from './styles';
import type { ProcessListRow } from './utils';

// Only modify workflows change a subscription, so only they have a delta
export const hasProcessDelta = ({ workflowTarget }: ProcessListRow) => workflowTarget === WorkflowTarget.MODIFY;

type WfoProcessListDeltaModalProps = {
  processId: string;
  onClose: () => void;
};

// The subscription delta of one process, opened from the row's "..." menu
export const WfoProcessListDeltaModal: FC<WfoProcessListDeltaModalProps> = ({ processId, onClose }) => {
  const t = useTranslations('processes.steps');
  const { loadingSpinnerStyle } = useWithOrchestratorTheme(getWfoProcessListDeltaStyles);
  const { data: rawProcessDetail, isFetching } = useGetRawProcessDetailQuery({ processId });
  const { oldText, newText } = getSubscriptionDiffTexts(rawProcessDetail);

  return (
    <WfoInformationModal title={t('showDelta')} onClose={onClose} maxWidth={1300}>
      {isFetching ?
        <div css={loadingSpinnerStyle}>
          <EuiLoadingSpinner size="xl" />
        </div>
      : <WfoDiff oldText={oldText} newText={newText} syntax="javascript" />}
    </WfoInformationModal>
  );
};
