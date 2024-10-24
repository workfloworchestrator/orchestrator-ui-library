import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    TABLE_ROW_HEIGHT,
    WfoLoading,
    WfoTableColumnConfig,
    WfoWrench,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge, WfoNestedTable } from '@/components';
import { mapNmsPortsToNmsPortTableListItems } from '@/components';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import { NmsChassisPort, NmsPortTableColumns } from '@/types';

import { portComparator } from '../utils';
import { SurfMaintenanceModeContextMenu } from './Ports';
import { SurfChassisPortVlanRangesTable } from './SurfChassisPortVlanRangesTable';

export type SurfNmsChassisDetailPortsProps = {
    ports: NmsChassisPort[];
    isFetching: boolean;
};

export const SurfNmsChassisDetailPorts: FC<SurfNmsChassisDetailPortsProps> = ({
    ports,
    isFetching,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');

    const { theme } = useOrchestratorTheme();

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
                <Link href={`${PATH_NMS_SERVICES}/${record.subscriptionId}`}>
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
        // Todo: consider combining both maintenanceMode and contextMenu into one column
        maintenanceMode: {
            columnType: ColumnType.CONTROL, // todo should be data
            width: '24px',
            disableDefaultCellStyle: true,
            renderControl: (row) =>
                row.speed === 'VCG' && (
                    <div css={{ height: TABLE_ROW_HEIGHT }}>
                        <WfoWrench
                            width={16}
                            height={16}
                            color={theme.colors.primaryText}
                        />
                    </div>
                ),
        },
        contextMenu: {
            columnType: ColumnType.CONTROL,
            // Fixed width to stick on the right side of the table
            width: '50px',
            renderControl: (row) =>
                row.speed === 'VCG' && <SurfMaintenanceModeContextMenu />,
        },
    };

    if (!ports) {
        return <WfoLoading />;
    }

    const mappedData = mapNmsPortsToNmsPortTableListItems(ports);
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
