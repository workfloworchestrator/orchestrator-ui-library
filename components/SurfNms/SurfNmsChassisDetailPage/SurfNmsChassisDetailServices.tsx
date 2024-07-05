import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    PATH_SUBSCRIPTIONS,
    WfoBasicTable,
    WfoFirstPartUUID,
    WfoLoading,
    WfoTableColumns,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ColumnType,
    WfoGroupedTable,
    WfoTableColumnConfig,
} from '@/components';
import { useGetRelatedSubscriptionsForChassisQuery } from '@/rtk';
import { ExpandedRowParams, RelatedSubscriptionForChassis } from '@/types';

// Todo: temporary rename to avoid name clash
import { WfoGroupedTable as WfoGroupedTable2 } from '../../WfoTable/WfoGroupedTable/WfoGroupedTable';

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

    const groupedData = data.relatedSubscriptions.reduce<
        Record<string, RelatedSubscriptionForChassis[]>
    >((groupedData, relatedSubscription) => {
        const group = relatedSubscription.product.productType;

        return {
            ...groupedData,
            [group]: [...(groupedData[group] || []), relatedSubscription],
        };
    }, {});

    const columns: WfoTableColumns<RelatedSubscriptionForChassis> = {
        product: {
            field: 'product',
            name: t('service'),
            width: '100',
            filterable: false,
            sortable: false,
            render: (value) => value.tag,
        },
        subscriptionId: {
            field: 'subscriptionId',
            name: t('subscriptionId'),
            width: '120',
            filterable: false,
            sortable: false,
            render: (value) => <WfoFirstPartUUID UUID={value} />,
        },
        description: {
            field: 'description',
            name: t('description'),
            filterable: false,
            sortable: false,
            render: (value, record) => (
                <Link href={`${PATH_SUBSCRIPTIONS}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
        note: {
            field: 'note',
            name: t('note'),
            filterable: false,
            sortable: false,
        },
    };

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

    const renderExpandedRow = ({
        data,
        columns,
        customTableStyle,
    }: ExpandedRowParams<RelatedSubscriptionForChassis>) => (
        <WfoBasicTable
            data={data}
            columns={columns}
            customTableStyle={customTableStyle}
        />
    );

    return (
        <>
            <EuiSpacer />
            <WfoGroupedTable
                data={groupedData}
                groupNameLabel={t('serviceType')}
                columns={columns}
                isLoading={isFetching}
                renderExpandedRow={renderExpandedRow}
            />

            <EuiSpacer />
            <WfoGroupedTable2
                data={groupedData}
                columnConfig={columnConfig}
                groupNameLabel={t('serviceType')}
            />
        </>
    );
};
