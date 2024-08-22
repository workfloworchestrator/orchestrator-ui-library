import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    PATH_SUBSCRIPTIONS,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ColumnType,
    SurfNmsServiceStatusBadge,
    WfoTable,
    WfoTableColumnConfig,
    getWfoGroupedTableStyles,
    getWfoTableStyles,
    mapNmsSubscriptionToNmsVlanListItems,
} from '@/components';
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
};

export type SurfChassisPortVlanRangesTableProps = {
    subscriptionId: string;
};

export const SurfChassisPortVlanRangesTable = ({
    subscriptionId,
}: SurfChassisPortVlanRangesTableProps) => {
    const { expandedRowStyle } = useWithOrchestratorTheme(getWfoTableStyles);
    const { innerTableHeaderStyle } = useWithOrchestratorTheme(
        getWfoGroupedTableStyles,
    );

    const t = useTranslations('nms.chassis.detail.ports');
    const graphqlQueryVariables: VlansForPortSubscriptionQueryVariables = {
        id: subscriptionId,
    };

    const { data, isLoading } = useGetVlansForPortSubscriptionQuery(
        graphqlQueryVariables,
    );
    const mappedData = mapNmsSubscriptionToNmsVlanListItems(data);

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
                <Link href={`${PATH_SUBSCRIPTIONS}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
    };

    return (
        <td colSpan={999}>
            <WfoTable
                isLoading={isLoading}
                data={mappedData}
                columnConfig={columnConfig}
                css={{
                    'thead > tr > th': {
                        ...innerTableHeaderStyle,
                    },
                    'tbody > tr > td': {
                        ...expandedRowStyle,
                    },
                }}
            />
        </td>
    );
};
