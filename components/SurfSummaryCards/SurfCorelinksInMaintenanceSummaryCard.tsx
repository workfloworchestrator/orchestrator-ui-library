import React from 'react';

import { useTranslations } from 'next-intl';

import {
    Filter,
    PATH_SUBSCRIPTIONS,
    SUBSCRIPTION_DESCRIPTION_COLUMN,
    SUBSCRIPTION_ID_COLUMN,
    SearchResult,
    SummaryCardListItem,
    SummaryCardStatus,
    WfoQueryParams,
    WfoSubscriptionListTab,
    WfoSummaryCard,
    getSubscriptionSummarySearchPayload,
    getUrlWithQueryParams,
    optionalArrayMapper,
    useSearchQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

const MAINTENANCE_MODE_CEL =
    'subscription.product.tag == "cl" && maintenance_mode == true';

// Elasticsearch equivalent of `subscription.status == "active" && MAINTENANCE_MODE_CEL`.
// This is what the subscriptions list page sends after the user lands there via the
// card's button, so the count here matches the list.
const activeCorelinksInMaintenanceFilter = {
    bool: {
        must: [
            { term: { 'subscription.status': 'active' } },
            { term: { 'subscription.product.tag': 'cl' } },
            { term: { maintenance_mode: true } },
        ],
    },
} as unknown as Filter;

const corelinksInMaintenanceSearchPayload = getSubscriptionSummarySearchPayload(
    activeCorelinksInMaintenanceFilter,
);

// Unlike the library mapper, this one deliberately leaves the start date out.
const mapSearchResultToSummaryCardListItem = (
    result: SearchResult,
): SummaryCardListItem => ({
    title: String(
        result.response_columns[SUBSCRIPTION_DESCRIPTION_COLUMN] ?? '',
    ),
    value: '',
    url: `${PATH_SUBSCRIPTIONS}/${result.response_columns[SUBSCRIPTION_ID_COLUMN]}`,
});

export const SurfCorelinksInMaintenanceSummaryCard = () => {
    const t = useTranslations('startPage.corelinksInMaintenance');

    const { data, isLoading, isFetching } = useSearchQuery(
        corelinksInMaintenanceSearchPayload,
    );
    const totalItems = data?.cursor?.total_items;

    if (!totalItems) {
        return null;
    }

    const queryParams = {
        [WfoQueryParams.FILTER_STRING]: MAINTENANCE_MODE_CEL,
        [WfoQueryParams.ACTIVE_TAB]: WfoSubscriptionListTab.ACTIVE,
    };

    return (
        <WfoSummaryCard
            headerTitle={t('headerTitle')}
            headerValue={totalItems}
            headerStatus={SummaryCardStatus.Error}
            listTitle={t('listTitle')}
            listItems={optionalArrayMapper(
                data?.data,
                mapSearchResultToSummaryCardListItem,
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
