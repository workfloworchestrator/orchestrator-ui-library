import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    PATH_SUBSCRIPTIONS,
    WfoError,
    WfoLoading,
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
import { NmsPortTableColumns } from '@/types';

import { SurfChassisPortVlanRangesTable } from './SurfChassisPortVlanRangesTable';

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

    const columns: WfoTableColumnConfig<NmsPortTableColumns> = {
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
