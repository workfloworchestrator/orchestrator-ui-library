import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { PATH_SUBSCRIPTIONS, WfoSummaryCard } from '@/components';
import { useSearchQuery } from '@/rtk';
import { Filter } from '@/types';
import { optionalArrayMapper } from '@/utils';

import { mapSubscriptionSearchResultToSummaryCardListItem } from './mappers';
import { getSubscriptionSummarySearchPayload } from './searchPayloads';
import { SummaryCardColorProps, getSummaryCardColor } from './summaryCardColor';

// Elasticsearch equivalent of the list page's default Active tab filter
// (`subscription.status == "active"`), so the count on the card matches the list.
const activeSubscriptionsFilter = {
  bool: {
    must: [{ term: { 'subscription.status': 'active' } }],
  },
} as unknown as Filter;

const activeSubscriptionsSearchPayload = getSubscriptionSummarySearchPayload(activeSubscriptionsFilter);

export const WfoLatestActiveSubscriptionsSummaryCard: FC<SummaryCardColorProps> = ({ color = 'info' }) => {
  const t = useTranslations('startPage.activeSubscriptions');

  const { data, isFetching, isLoading } = useSearchQuery(activeSubscriptionsSearchPayload);
  const activeSubscriptionCount = data?.cursor?.total_items ?? '-';

  return (
    <WfoSummaryCard
      headerTitle={t('headerTitle')}
      headerValue={activeSubscriptionCount}
      color={getSummaryCardColor(color, activeSubscriptionCount)}
      listTitle={t('listTitle')}
      listItems={optionalArrayMapper(data?.data, mapSubscriptionSearchResultToSummaryCardListItem)}
      button={{ name: t('buttonText'), url: PATH_SUBSCRIPTIONS }}
      isLoading={isLoading}
      isFetching={isFetching}
    />
  );
};
