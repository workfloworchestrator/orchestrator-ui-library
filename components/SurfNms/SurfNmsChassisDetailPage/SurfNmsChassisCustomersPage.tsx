import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    PATH_SUBSCRIPTIONS,
    WfoFirstPartUUID,
    WfoLoading,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ColumnType, WfoTableColumnConfig } from '@/components';
import { SurfNmsServiceStatusBadge } from '@/components/SurfBadges/SurfNmsServiceStatusBadge';
import { FILTER_NON_TERMINATED_VALUE } from '@/components/SurfNms/constants';
import { WfoGroupedTable } from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTable';
import { groupData } from '@/components/WfoTable/WfoGroupedTable/utils';
import { useGetRelatedSubscriptionsForChassisQuery } from '@/rtk';
import { NmsServiceStatus, RelatedSubscriptionForChassis } from '@/types';

export type SurfNmsChassisCustomersPageProps = {
    chassisId: string;
};

export const SurfNmsChassisCustomersPage: FC<
    SurfNmsChassisCustomersPageProps
> = ({ chassisId }) => {
    const t = useTranslations('nms.chassis.detail');

    const { data, isLoading, isFetching } =
        useGetRelatedSubscriptionsForChassisQuery({
            first: NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
            after: 0,
            subscriptionId: chassisId,
            relatedSubscriptionsFilter: [
                {
                    field: 'status',
                    value: FILTER_NON_TERMINATED_VALUE,
                },
            ],
        });

    if (!data || isLoading) {
        return <WfoLoading />;
    }

    const groupedData = groupData(data.relatedSubscriptions, [
        (subscription) => subscription.customer.fullname,
        (subscription) => subscription.product.productType,
    ]);

    const columnConfig: WfoTableColumnConfig<RelatedSubscriptionForChassis> = {
        product: {
            label: t('common.service'),
            columnType: ColumnType.DATA,
            renderData: (value) => value.tag,
        },
        status: {
            label: t('common.status'),
            columnType: ColumnType.DATA,
            renderData: () => (
                <SurfNmsServiceStatusBadge
                    serviceStatus={NmsServiceStatus.NOT_AVAILABLE}
                />
            ),
        },
        subscriptionId: {
            label: t('common.subscriptionId'),
            columnType: ColumnType.DATA,
            renderData: (value) => <WfoFirstPartUUID UUID={value} />,
        },
        description: {
            label: t('common.description'),
            columnType: ColumnType.DATA,
            renderData: (value, record) => (
                <Link href={`${PATH_SUBSCRIPTIONS}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
        note: {
            label: t('common.note'),
            columnType: ColumnType.DATA,
        },
    };

    return (
        <>
            <EuiSpacer />
            <WfoGroupedTable
                data={groupedData}
                columnConfig={columnConfig}
                groupNameLabel={t('customers.customer')}
                isLoading={isFetching}
            />
        </>
    );
};
