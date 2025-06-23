import React from 'react';

import { useTranslations } from 'next-intl';

import {
    GraphqlQueryVariables,
    PATH_SUBSCRIPTIONS,
    SortOrder,
    Subscription,
    SummaryCardStatus,
    WfoQueryParams,
    WfoSubscriptionListTab,
    WfoSummaryCard,
    getUrlWithQueryParams,
    optionalArrayMapper,
    useGetSubscriptionSummaryListQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { mapInMaintenanceCorelinksToSummaryCardListItem } from '@/components/SurfSummaryCards/mappers';

export const SurfCorelinksInMaintenanceSummaryCard = () => {
    const t = useTranslations('startPage.corelinksInMaintenance');

    const subscriptionQueryVariables: GraphqlQueryVariables<Subscription> = {
        first: 5,
        after: 0,
        sortBy: {
            field: 'startDate',
            order: SortOrder.DESC,
        },
        filterBy: [
            {
                field: 'status',
                value: 'Active',
            },
        ],
        query: '"maintenance_mode true"',
    };

    const { data, isLoading, isFetching } = useGetSubscriptionSummaryListQuery(
        subscriptionQueryVariables,
    );

    if (!data?.pageInfo.totalItems) {
        return null;
    }

    const queryParams = {
        [WfoQueryParams.SORT_BY]: 'field-startDate_order-DESC',
        [WfoQueryParams.QUERY_STRING]: '"maintenance_mode true"',
        [WfoQueryParams.ACTIVE_TAB]: WfoSubscriptionListTab.ACTIVE,
    };

    return (
        <WfoSummaryCard
            headerTitle={t('headerTitle')}
            headerValue={data?.pageInfo.totalItems ?? '-'}
            headerStatus={SummaryCardStatus.Error}
            listTitle={t('listTitle')}
            listItems={optionalArrayMapper(
                data?.subscriptions,
                mapInMaintenanceCorelinksToSummaryCardListItem,
            )}
            button={{
                name: t('buttonText'),
                url: getUrlWithQueryParams(PATH_SUBSCRIPTIONS, queryParams),
            }}
            isLoading={isLoading}
            isFetching={isFetching}
        />
    );
};
