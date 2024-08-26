import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    PATH_SUBSCRIPTIONS,
    Subscription,
    WfoFirstPartUUID,
    WfoLoading,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ColumnType,
    WfoGroupedTable,
    WfoTableColumnConfig,
    groupData,
} from '@/components';
import { FILTER_NON_TERMINATED_VALUE } from '@/components/SurfNms/constants';
import {
    noWirelessProductFilter,
    useGetSubscriptionsForCustomerQuery,
} from '@/rtk';

type CustomerServiceListItem = Pick<
    Subscription,
    'subscriptionId' | 'description' | 'product'
>;

export interface SurfNmsCustomerServicesTabProps {
    customerShortcode: string;
}

export const SurfNmsCustomerServicesTab: FC<
    SurfNmsCustomerServicesTabProps
> = ({ customerShortcode }) => {
    const t = useTranslations('nms.customers.detail.services');

    const { data, isLoading, isFetching } = useGetSubscriptionsForCustomerQuery(
        {
            shortcode: customerShortcode,
            numberOfSubscriptionsPerCustomer:
                NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
            filterSubscriptionBy: [
                noWirelessProductFilter,
                {
                    field: 'status',
                    value: FILTER_NON_TERMINATED_VALUE,
                },
            ],
        },
    );

    if (isLoading) {
        return <WfoLoading />;
    }

    const groupedData = data
        ? groupData(data.customers[0].subscriptions, [
              (subscription) => subscription.product.productType,
          ])
        : {};

    const columnConfig: WfoTableColumnConfig<CustomerServiceListItem> = {
        product: {
            label: t('service'),
            width: '100',
            columnType: ColumnType.DATA,
            renderData: (value) => value.tag,
        },
        description: {
            label: t('description'),
            columnType: ColumnType.DATA,
            renderData: (value, record) => (
                <Link href={`${PATH_SUBSCRIPTIONS}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
        subscriptionId: {
            label: t('subscriptionId'),
            width: '120',
            columnType: ColumnType.DATA,
            renderData: (value) => <WfoFirstPartUUID UUID={value} />,
        },
    };

    return (
        <>
            <EuiSpacer />
            <WfoGroupedTable<CustomerServiceListItem>
                data={groupedData}
                columnConfig={columnConfig}
                groupNameLabel={t('serviceType')}
                isLoading={isFetching}
            />
        </>
    );
};
