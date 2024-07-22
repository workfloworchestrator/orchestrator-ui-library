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
import { groupData } from '@/components/WfoTable/WfoGroupedTable/utils';
import { useGetRelatedSubscriptionsForChassisQuery } from '@/rtk';
import { RelatedSubscriptionForChassis } from '@/types';

import { WfoGroupedTable } from '../../WfoTable/WfoGroupedTable/WfoGroupedTable';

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
    });

    if (!data) {
        return <WfoLoading />;
    }

    const chassisDetailServiceList: ChassisDetailServiceListItem[] =
        data.relatedSubscriptions;

    const groupedData = groupData(chassisDetailServiceList, [
        (subscription) => subscription.product.productType,
    ]);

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
                data={groupedData}
                columnConfig={columnConfig}
                groupNameLabel={t('services.serviceType')}
                isLoading={isFetching}
            />
        </>
    );
};
