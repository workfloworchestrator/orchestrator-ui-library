import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiButtonIcon } from '@elastic/eui';
import {
    ColumnType,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServiceStatusBadge,
    WfoTableDataNestedRows,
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

    const [expandedRowIds, setExpandedRowIds] = useState<string[]>([]);
    const toggleExpandedRow = (groupName: string) => {
        setExpandedRowIds((prevState) => {
            // Collapse group
            if (prevState.includes(groupName)) {
                return prevState.filter((value) => value !== groupName);
            }

            // Expand group
            return [...prevState, groupName];
        });
    };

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
            isFilterable: false,
            isSortable: false,
        },
        status: {
            columnType: ColumnType.DATA,
            label: t('status'),
            isFilterable: false,
            isSortable: false,
            renderData: (cellValue) => (
                <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
            ),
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

    // All possible expandable rows -- used to render the button
    const allUniqueRowIdToExpandedRowEntries = mappedData.map((dataRow) => [
        dataRow.subscriptionId,
        <>
            {mappedData
                .filter(
                    (value) => value.subscriptionId === dataRow.subscriptionId,
                )
                .map((value) => (
                    <WfoTableDataNestedRows
                        key={value.subscriptionId}
                        data={value.inUseBy}
                        columnConfig={columnConfig}
                        uniqueRowId="subscriptionId"
                        getNestedRows={(row) => row.inUseBy}
                    />
                ))}
        </>,
    ]);
    const uniqueRowIdToExpandedRowEntries =
        allUniqueRowIdToExpandedRowEntries.filter((value) => {
            // value[0] is a subscriptionId
            const key = value[0] ?? '';
            return expandedRowIds.includes(key.toString());
        });

    const uniqueRowIdToExpandedRowMap = Object.fromEntries(
        uniqueRowIdToExpandedRowEntries,
    );

    return (
        <WfoInnerTable
            data={mappedData}
            columnConfig={{
                expandButton: {
                    columnType: ColumnType.CONTROL,
                    renderControl: ({ subscriptionId, inUseBy }) => {
                        if (inUseBy.length === 0 || !subscriptionId) {
                            return null;
                        }

                        const isExpanded =
                            uniqueRowIdToExpandedRowMap.hasOwnProperty(
                                subscriptionId.toString(),
                            );

                        return (
                            <EuiButtonIcon
                                onClick={() =>
                                    toggleExpandedRow(subscriptionId.toString())
                                }
                                iconType={
                                    isExpanded ? 'arrowDown' : 'arrowRight'
                                }
                            />
                        );
                    },
                },
                ...columnConfig,
            }}
            isLoading={isLoading}
            rowExpandingConfiguration={{
                uniqueRowId: 'subscriptionId',
                uniqueRowIdToExpandedRowMap,
            }}
        />
    );
};
