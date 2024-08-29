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
    WfoNestedTable,
    WfoTableColumnConfig,
} from '@/components';
import { mapNmsPortsToNmsPortTableListItems } from '@/components';
import {
    PortsForChassisQueryVariables,
    useGetPortsForChassisQuery,
} from '@/rtk';
import { NmsPortTableColumns } from '@/types';

import { portComparator } from '../utils';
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
        port: {
            columnType: ColumnType.DATA,
            label: t('port'),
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
        portComparator(left.port, right.port),
    );

    return (
        <>
            <EuiSpacer />
            <WfoNestedTable
                data={sortedData}
                columnConfig={columns}
                isLoading={isFetching}
                uniqueRowId="port"
            >
                {(row) => (
                    <SurfChassisPortVlanRangesTable
                        key={row.port}
                        subscriptionId={row.subscriptionId}
                    />
                )}
            </WfoNestedTable>
        </>
    );
};
