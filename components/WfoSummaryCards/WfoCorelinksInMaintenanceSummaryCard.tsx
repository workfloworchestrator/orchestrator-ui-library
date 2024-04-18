import React from 'react';

import {
    GraphqlQueryVariables,
    PATH_SUBSCRIPTIONS,
    SortOrder,
    Subscription,
    SummaryCardStatus,
    WfoSummaryCard,
    mapSubscriptionSummaryToSummaryCardListItem,
    optionalArrayMapper,
    useGetSubscriptionSummaryListQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

export const WfoCorelinksInMaintenanceSummaryCard = () => {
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

    const { data, isLoading } = useGetSubscriptionSummaryListQuery(
        subscriptionQueryVariables,
    );

    // Todo: add translations
    return (
        <WfoSummaryCard
            headerTitle={'Todo Corelinks in Maintenance'}
            headerValue={data?.pageInfo.totalItems ?? 0}
            headerStatus={SummaryCardStatus.Neutral}
            listTitle={'TodoListTitle'}
            listItems={optionalArrayMapper(
                data?.subscriptions,
                mapSubscriptionSummaryToSummaryCardListItem,
            )}
            button={{
                name: 'Todo',
                url: `${PATH_SUBSCRIPTIONS}?sortBy=field-startDate_order-DESC&queryString="maintenance_mode+true"&activeTab=ACTIVE`,
            }}
            isLoading={isLoading}
        />
    );
};
