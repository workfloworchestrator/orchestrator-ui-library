import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    PATH_SUBSCRIPTIONS,
    WfoError,
    WfoLoading,
    WfoTableColumns,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ColumnType,
    SurfNmsServiceStatusBadge,
    WfoTableColumnConfig,
} from '@/components';
import { mapNmsPortsToNmsPortTableListItems } from '@/components';
import { WfoNestedTable } from '@/components';
import { WfoNestedTable as WfoNestedTable2 } from '@/components/WfoTable/WfoNestedTable/WfoNestedTable';
import { portComparator } from '@/components/SurfNms/utils';
import {
    PortsForChassisQueryVariables,
    useGetPortsForChassisQuery,
} from '@/rtk';
import { ExpandedRowParams, NmsPortTableColumns } from '@/types';

import {
    NmsPortTableExpandedRowColumns,
    SurfChassisPortVlanRangesTable,
} from './SurfChassisPortVlanRangesTable';

export type SurfNmsChassisDetailPortsProps = {
    chassisName: string;
};

export const SurfNmsChassisDetailPorts: FC<SurfNmsChassisDetailPortsProps> = ({
    chassisName,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');

    const graphqlQueryVariables: PortsForChassisQueryVariables = {
        chassisName: chassisName,
    };

    const { data, isFetching, error } = useGetPortsForChassisQuery(
        graphqlQueryVariables,
        { skip: !chassisName },
    );

    const columns: WfoTableColumns<NmsPortTableColumns> = {
        subscriptionId: {
            field: 'subscriptionId',
            name: t('subscriptionId'),
            width: '0',
            filterable: false,
            sortable: false,
            render: () => <></>,
        },
        name: {
            field: 'name',
            name: t('name'),
            width: '120',
            filterable: false,
            sortable: false,
        },
        status: {
            field: 'status',
            name: t('status'),
            width: '120',
            filterable: false,
            sortable: false,
            render: (cellValue) => (
                <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
            ),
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
        speed: {
            field: 'speed',
            name: t('speed'),
            width: '175',
            filterable: false,
            sortable: false,
        },
        patch: {
            field: 'patch',
            name: t('patch'),
            filterable: false,
            sortable: false,
        },
    };

    const expandedRowColumns: WfoTableColumns<NmsPortTableExpandedRowColumns> =
        {
            vlanRange: {
                field: 'vlanRange',
                name: t('vlanRange'),
                width: '150',
                filterable: false,
                sortable: false,
            },
            status: {
                field: 'status',
                name: t('status'),
                width: '150',
                filterable: false,
                sortable: false,
                render: (cellValue) => (
                    <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
                ),
            },
            description: {
                field: 'description',
                name: t('description'),
                filterable: false,
                sortable: false,
                render: (value, record) => (
                    <Link
                        href={`${PATH_SUBSCRIPTIONS}/${record.subscriptionId}`}
                    >
                        {value}
                    </Link>
                ),
            },
        };

    // Updated NestedTable
    const columns2: WfoTableColumnConfig<NmsPortTableColumns> = {
        name: {
            columnType: ColumnType.DATA,
            label: t('name'), // todo rename to 'port'
            width: '120',
            isFilterable: false,
            isSortable: false,
        },
        status: {
            columnType: ColumnType.DATA,
            label: t('status'),
            width: '120',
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
        speed: {
            columnType: ColumnType.DATA,
            label: t('speed'),
            width: '175',
            isFilterable: false,
            isSortable: false,
        },
        patch: {
            columnType: ColumnType.DATA,
            label: t('patch'),
            isFilterable: false,
            isSortable: false,
        },
    };

    // const renderExpandedRow = ({
    //     customTableStyle,
    //     extraData,
    // }: ExpandedRowParams<
    //     NmsPortTableExpandedRowColumns,
    //     NmsPortTableColumns
    // >) => (
    //     <SurfChassisPortVlanRangesTable
    //         columns={expandedRowColumns2}
    //         extraData={extraData}
    //     />
    // );

    if (error) {
        return <WfoError />;
    }
    if (!data) {
        return <WfoLoading />;
    }
    if (!chassisName || Array.isArray(chassisName)) {
        return <WfoError />;
    }

    const mappedData = mapNmsPortsToNmsPortTableListItems(data);
    const sortedData = mappedData.toSorted((left, right) =>
        portComparator(left.name, right.name),
    );

    return (
        <>
            <EuiSpacer />
            <WfoNestedTable2
                data={sortedData}
                columnConfig={columns2}
                isLoading={isFetching}
                uniqueRowId="name"
            >
                {(row) => (
                    <SurfChassisPortVlanRangesTable
                        subscriptionId={row.subscriptionId}
                    />
                )}
            </WfoNestedTable2>

            {/*<EuiSpacer />*/}
            {/*<WfoNestedTable<NmsPortTableColumns, NmsPortTableExpandedRowColumns>*/}
            {/*    data={sortedData}*/}
            {/*    columns={columns}*/}
            {/*    expandedRowColumns={expandedRowColumns}*/}
            {/*    isLoading={isFetching}*/}
            {/*    renderExpandedRow={renderExpandedRow}*/}
            {/*    itemId={'name' as keyof NmsPortTableColumns & object} //TODO Fix typing when merging with GroupedTable's implementation*/}
            {/*/>*/}
        </>
    );
};
