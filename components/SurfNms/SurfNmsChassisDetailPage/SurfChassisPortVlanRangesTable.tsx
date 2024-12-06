import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    ColumnType,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServiceStatusBadge,
    mapNmsSubscriptionToNmsVlanListItems,
} from '@/components';
import { NON_TERMINATED_SUBSCRIPTION_STATUSES } from '@/components/SurfNms/constants';
import { WfoInnerTable } from '@/components/WfoNestedTable/WfoInnerTable';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import {
    VlansForPortSubscriptionQueryVariables,
    useGetVlansForPortSubscriptionQuery,
} from '@/rtk/endpoints/vlanRangesForPort';
import { NmsPortTableColumns } from '@/types';

export type NmsPortTableExpandedRowColumns = Pick<
    NmsPortTableColumns,
    'description' | 'status'
> & {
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
    // Todo:
    // data
    console.log('SurfChassisPortVlanRangesTable', { data, mappedData }); // Todo: 10 entries gets reduced to 4 --> check why

    const columnConfig: WfoTableColumnConfig<NmsPortTableExpandedRowColumns> = {
        vlanRange: {
            columnType: ColumnType.DATA,
            label: t('vlanRange'),
            width: '150px',
            isFilterable: false,
            isSortable: false,
        },
        status: {
            columnType: ColumnType.DATA,
            label: t('status'),
            width: '150px',
            isFilterable: false,
            isSortable: false,
            renderData: (cellValue) => (
                <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
            ),
        },
        description: {
            columnType: ColumnType.DATA,
            label: t('description'),
            isFilterable: false,
            isSortable: false,
            renderData: (value, record) => (
                <Link href={`${PATH_NMS_SERVICES}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
    };

    return (
        <WfoInnerTable
            data={mappedData}
            columnConfig={columnConfig}
            isLoading={isLoading}
        />
    );
};
