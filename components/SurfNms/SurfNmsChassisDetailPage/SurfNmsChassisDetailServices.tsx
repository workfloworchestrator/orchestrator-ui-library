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

import {
    ColumnType,
    WfoGroupedTable,
    WfoTableColumnConfig,
} from '@/components';
import { FILTER_NON_TERMINATED_VALUE } from '@/components/SurfNms/constants';
import { groupData } from '@/components/WfoTable/WfoGroupedTable/utils';
import { useGetRelatedSubscriptionsForChassisQuery } from '@/rtk';
import { RelatedSubscriptionForChassis } from '@/types';

type ChassisDetailServiceListItem = Omit<
    RelatedSubscriptionForChassis,
    'customer'
>;

export type SurfNmsChassisDetailServicesProps = {
    chassisId: string;
};

export const SurfNmsChassisDetailServices: FC<
    SurfNmsChassisDetailServicesProps
> = ({ chassisId }) => {
    const t = useTranslations('nms.chassis.detail');

    const { data, isFetching } = useGetRelatedSubscriptionsForChassisQuery({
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

    if (!data) {
        return <WfoLoading />;
    }

    const chassisDetailServiceList: ChassisDetailServiceListItem[] =
        data.relatedSubscriptions;

    const groupedData = groupData(chassisDetailServiceList, [
        (subscription) => subscription.product.productType,
    ]);

    const groupedDataSortedByProduct = Object.fromEntries(
        Object.entries(groupedData).sort(([productA], [productB]) =>
            productA.localeCompare(productB),
        ),
    );

    const columnConfig: WfoTableColumnConfig<ChassisDetailServiceListItem> = {
        product: {
            label: t('common.service'),
            width: '100',
            columnType: ColumnType.DATA,
            renderData: (value) => value.tag,
        },
        subscriptionId: {
            label: t('common.subscriptionId'),
            width: '120',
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
                data={groupedDataSortedByProduct}
                columnConfig={columnConfig}
                groupNameLabel={t('services.serviceType')}
                isLoading={isFetching}
            />
        </>
    );
};
