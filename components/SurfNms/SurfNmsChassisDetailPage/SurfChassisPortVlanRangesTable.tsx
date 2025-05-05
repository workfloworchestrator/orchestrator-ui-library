import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    ColumnType,
    WfoFirstPartUUID,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServiceStatusBadge,
    mapNmsSubscriptionToNmsVlanListItems,
} from '@/components';
import { WfoInnerTable, useNestedRows } from '@/components';
import { NON_TERMINATED_SUBSCRIPTION_STATUSES } from '@/components/SurfNms/constants';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import {
    VlansForPortSubscriptionQueryVariables,
    useGetVlansForPortSubscriptionQuery,
} from '@/rtk/endpoints/vlanRangesForPort';
import { NmsPortTableColumns, NmsServiceStatus } from '@/types';

export type NmsPortTableExpandedRowColumns = Pick<
    NmsPortTableColumns,
    'description'
> & {
    status: NmsServiceStatus;
    vlanRange: string;
    subscriptionId?: string;
    inUseBy: NmsPortTableExpandedRowColumns[];
};

export type SurfChassisPortVlanRangesTableProps = {
    subscriptionId: string;
};

export const SurfChassisPortVlanRangesTable = ({
    subscriptionId,
}: SurfChassisPortVlanRangesTableProps) => {
    const t = useTranslations('nms.chassis.detail.ports');

    const graphqlQueryVariables: VlansForPortSubscriptionQueryVariables = {
        id: subscriptionId,
        inUseBySubscriptionStatusFilter:
            NON_TERMINATED_SUBSCRIPTION_STATUSES.join(','),
    };

    const { data, isLoading } = useGetVlansForPortSubscriptionQuery(
        graphqlQueryVariables,
    );

    const mappedData = mapNmsSubscriptionToNmsVlanListItems(data);

    // Be careful adding fixed widths, due to the styles of the nested table the data might get hidden
    const columnConfig: WfoTableColumnConfig<NmsPortTableExpandedRowColumns> = {
        vlanRange: {
            columnType: ColumnType.DATA,
            label: t('vlanRange'),
            width: '125px',
            isFilterable: false,
            isSortable: false,
        },
        status: {
            columnType: ColumnType.DATA,
            label: t('status'),
            width: '100px',
            isFilterable: false,
            isSortable: false,
            renderData: (cellValue) => (
                <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
            ),
        },
        subscriptionId: {
            columnType: ColumnType.DATA,
            label: t('subscriptionId'),
            width: '125px',
            isFilterable: false,
            isSortable: false,
            renderData: (value) =>
                value ? <WfoFirstPartUUID UUID={value} /> : '',
            renderTooltip: (value) => value ?? '',
        },
        description: {
            columnType: ColumnType.DATA,
            label: t('description'),
            // Squeezes all columns to the left, solving spacing problems with the expand button
            width: '100%',
            isFilterable: false,
            isSortable: false,
            renderData: (value, record) => (
                <Link href={`${PATH_NMS_SERVICES}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
    };

    const { uniqueRowIdToExpandedRowMap, innerTableColumnConfig } =
        useNestedRows({
            data: mappedData ?? [],
            columnConfig: columnConfig,
            uniqueRowId: 'subscriptionId',
            getNestedRows: (row) => row.inUseBy,
        });

    return (
        <WfoInnerTable
            data={mappedData}
            columnConfig={innerTableColumnConfig}
            isLoading={isLoading}
            rowExpandingConfiguration={{
                uniqueRowId: 'subscriptionId',
                uniqueRowIdToExpandedRowMap,
            }}
        />
    );
};
