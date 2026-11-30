import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { PATH_WORKFLOWS, WfoSummaryCard } from '@/components';
import { WfoWorkflowsListTabType } from '@/pages/workflows/tabConfig';
import { useGetProcessListSummaryQuery } from '@/rtk';
import { WfoQueryParams, getUrlWithQueryParams, optionalArrayMapper } from '@/utils';

import { mapProcessSummaryToSummaryCardListItem } from './mappers';
import { getMyWorkflowListSummaryQueryVariables } from './queryVariables';
import { SummaryCardColorProps, getSummaryCardColor } from './summaryCardColor';

export type WfoMyWorkflowsSummaryCardProps = SummaryCardColorProps & {
  username: string;
};

export const WfoMyWorkflowsSummaryCard: FC<WfoMyWorkflowsSummaryCardProps> = ({ username, color = 'success' }) => {
  const t = useTranslations('startPage.myWorkflows');

  const {
    data: myWorkflowsSummaryResponse,
    isFetching,
    isLoading,
  } = useGetProcessListSummaryQuery(getMyWorkflowListSummaryQueryVariables(username));
  const myWorkflowCount = myWorkflowsSummaryResponse?.pageInfo.totalItems ?? '-';

  const queryParams = {
    [WfoQueryParams.ACTIVE_TAB]: WfoWorkflowsListTabType.COMPLETED,
    [WfoQueryParams.SORT_BY]: 'field-lastModifiedAt_order-DESC',
    [WfoQueryParams.QUERY_STRING]: `createdBy:"${username}"`,
  };

  return (
    <WfoSummaryCard
      headerTitle={t('headerTitle')}
      headerValue={myWorkflowCount}
      color={getSummaryCardColor(color, myWorkflowCount)}
      listTitle={t('listTitle')}
      listItems={optionalArrayMapper(myWorkflowsSummaryResponse?.processes, mapProcessSummaryToSummaryCardListItem)}
      button={{
        name: t('buttonText'),
        url: getUrlWithQueryParams(PATH_WORKFLOWS, queryParams),
      }}
      isLoading={isLoading}
      isFetching={isFetching}
    />
  );
};
