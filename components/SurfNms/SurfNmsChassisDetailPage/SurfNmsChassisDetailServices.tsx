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
import { useGetRelatedSubscriptionsForChassisQuery } from '@/rtk';
import { RelatedSubscriptionForChassis } from '@/types';

import { WfoGroupedTable } from '../../WfoTable/WfoGroupedTable/WfoGroupedTable';

export type SurfNmsChassisDetailServicesProps = {
    chassisId: string;
};

export const SurfNmsChassisDetailServices: FC<
    SurfNmsChassisDetailServicesProps
> = ({ chassisId }) => {
    const t = useTranslations('nms.chassis.detail.services');

    const { data, isFetching } = useGetRelatedSubscriptionsForChassisQuery({
        first: NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
        after: 0,
        subscriptionId: chassisId,
    });

    if (!data) {
        return <WfoLoading />;
    }

    const groupedData = data?.relatedSubscriptions.reduce<
        Record<string, RelatedSubscriptionForChassis[]>
    >((groupedData, relatedSubscription) => {
        const group = relatedSubscription.product.productType;

        return {
            ...groupedData,
            [group]: [...(groupedData[group] || []), relatedSubscription],
        };
    }, {});

    const columnConfig: WfoTableColumnConfig<RelatedSubscriptionForChassis> = {
        product: {
            label: t('service'),
            width: '100',
            columnType: ColumnType.DATA,
            // filterable: false,
            // sortable: false,
            renderData: (value) => value.tag,
        },
        subscriptionId: {
            label: t('subscriptionId'),
            width: '120',
            columnType: ColumnType.DATA,
            // filterable: false,
            // sortable: false,
            renderData: (value) => <WfoFirstPartUUID UUID={value} />,
        },
        description: {
            label: t('description'),
            columnType: ColumnType.DATA,
            // filterable: false,
            // sortable: false,
            renderData: (value, record) => (
                <Link href={`${PATH_SUBSCRIPTIONS}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
        note: {
            label: t('note'),
            columnType: ColumnType.DATA,
            // filterable: false,
            // sortable: false,
        },
    };

    return (
        <>
            <EuiSpacer />
            <WfoGroupedTable
                data={groupedData}
                columnConfig={columnConfig}
                groupNameLabel={t('serviceType')}
                isLoading={isFetching}
            />
        </>
    );
};
