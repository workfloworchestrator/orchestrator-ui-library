import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    TABLE_ROW_HEIGHT,
    WfoLoading,
    WfoTableColumnConfig,
    WfoWrench,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ProductType,
    SurfNmsServiceStatusBadge,
    WfoNestedTable,
    mapNmsPortsToNmsPortTableListItems,
} from '@/components';
import { NmsChassisPort, NmsPortTableColumns } from '@/types';

import { portComparator } from '../utils';
import { SurfMaintenanceModeContextMenu, SurfPortDescription } from './Ports';
import { SurfChassisPortVlanRangesTable } from './SurfChassisPortVlanRangesTable';

const PORT_SPEED_VCG = 'VCG';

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
            renderData: (value, record) => {
                const isLinkMember =
                    record.productType === ProductType.CORELINK &&
                    record.speed !== PORT_SPEED_VCG;
                return (
                    <SurfPortDescription
                        description={value}
                        isLinkMember={isLinkMember}
                        subscriptionId={record.subscriptionId}
                    />
                );
            },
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
        maintenanceModeContexMenu: {
            columnType: ColumnType.CONTROL,
            width: '80px',
            renderControl: (row) => (
                <div
                    css={{
                        display: 'flex',
                        height: TABLE_ROW_HEIGHT,
                        alignItems: 'center',
                        gap: theme.size.s,
                    }}
                >
                    <WfoWrench
                        css={{
                            visibility:
                                row.isInMaintenanceMode &&
                                row.speed === PORT_SPEED_VCG
                                    ? 'visible'
                                    : 'hidden',
                        }}
                        width={16}
                        height={16}
                        color={theme.colors.danger}
                    />
                    <SurfMaintenanceModeContextMenu
                        subscriptionId={row.subscriptionId}
                        isAllowedToToggleMaintenanceMode={
                            row.speed === PORT_SPEED_VCG
                        }
                        isInMaintenanceMode={row.isInMaintenanceMode}
                    />
                </div>
            ),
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
