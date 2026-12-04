import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { PATH_WORKFLOWS, WfoSummaryCard } from '@/components';
import { useGetProcessListSummaryQuery } from '@/rtk';
import { optionalArrayMapper } from '@/utils';

import { mapProcessSummaryToSummaryCardListItem } from './mappers';
import { activeWorkflowsListSummaryQueryVariables } from './queryVariables';
import { SummaryCardColorProps, getSummaryCardColor } from './summaryCardColor';

export const WfoActiveWorkflowsSummaryCard: FC<SummaryCardColorProps> = ({ color = 'success' }) => {
  const t = useTranslations('startPage.activeWorkflows');

  const {
    data: activeWorkflowsSummaryResponse,
    isFetching,
    isLoading,
  } = useGetProcessListSummaryQuery(activeWorkflowsListSummaryQueryVariables);
  const activeWorkflowCount = activeWorkflowsSummaryResponse?.pageInfo.totalItems ?? '-';

  return (
    <WfoSummaryCard
      headerTitle={t('headerTitle')}
      headerValue={activeWorkflowCount}
      color={getSummaryCardColor(color, activeWorkflowCount)}
      listTitle={t('listTitle')}
      listItems={optionalArrayMapper(activeWorkflowsSummaryResponse?.processes, mapProcessSummaryToSummaryCardListItem)}
      button={{ name: t('buttonText'), url: PATH_WORKFLOWS }}
      isLoading={isLoading}
      isFetching={isFetching}
    />
  );
};
