import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { PATH_TASKS, WfoSummaryCard } from '@/components';
import { useGetProcessListSummaryQuery } from '@/rtk';
import { optionalArrayMapper } from '@/utils';

import { mapProcessSummaryToSummaryCardListItem } from './mappers';
import { taskListSummaryQueryVariables } from './queryVariables';
import { SummaryCardColorProps, getSummaryCardColor, moreIsWorseCountColor } from './summaryCardColor';

export const WfoFailedTasksSummaryCard: FC<SummaryCardColorProps> = ({ color = moreIsWorseCountColor }) => {
  const t = useTranslations('startPage.failedTasks');

  const {
    data: failedTasksSummaryResponse,
    isFetching,
    isLoading,
  } = useGetProcessListSummaryQuery(taskListSummaryQueryVariables);
  const failedTaskCount = failedTasksSummaryResponse?.pageInfo.totalItems ?? '-';

  return (
    <WfoSummaryCard
      headerTitle={t('headerTitle')}
      headerValue={failedTaskCount}
      color={getSummaryCardColor(color, failedTaskCount)}
      listTitle={t('listTitle')}
      listItems={optionalArrayMapper(failedTasksSummaryResponse?.processes, mapProcessSummaryToSummaryCardListItem)}
      button={{ name: t('buttonText'), url: PATH_TASKS }}
      isLoading={isLoading}
      isFetching={isFetching}
    />
  );
};
