import React from 'react';

import { useTranslations } from 'next-intl';

import {
    GraphqlQueryVariables,
    PATH_SUBSCRIPTIONS,
    SortOrder,
    Subscription,
    SummaryCardStatus,
    WfoSummaryCard,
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
                url: `${PATH_SUBSCRIPTIONS}?sortBy=field-startDate_order-DESC&queryString="maintenance_mode+true"&activeTab=ACTIVE`,
            }}
            isLoading={isLoading}
            isFetching={isFetching}
        />
    );
};
