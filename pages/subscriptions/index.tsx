import React from 'react';

import {
    PolicyResource,
    WfoPolicyRenderPageFallback,
    WfoSubscriptionsListPage,
    type WfoSubscriptionsListPageProps,
} from '@orchestrator-ui/orchestrator-ui-components';

export const getTableColumnConfig: NonNullable<
    WfoSubscriptionsListPageProps['overrideDefaultTableColumns']
> = (config) => ({
    ...config,
    'customer.fullname': {
        ...config['customer.fullname']!,
        searchPath: 'subscription.customer_name',
    },
    'customer.shortcode': {
        ...config['customer.shortcode']!,
        searchPath: 'subscription.customer_abbreviation',
    },
});

export default function SubscriptionsPage() {
    return (
        <WfoPolicyRenderPageFallback
            resource={PolicyResource.NAVIGATION_SUBSCRIPTIONS}
        >
            <WfoSubscriptionsListPage
                overrideDefaultTableColumns={getTableColumnConfig}
            />
        </WfoPolicyRenderPageFallback>
    );
}
