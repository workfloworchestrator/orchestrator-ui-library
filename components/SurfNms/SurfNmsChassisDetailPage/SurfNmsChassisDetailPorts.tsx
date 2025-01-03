import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiButtonEmpty, EuiFlexGroup, EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    WfoFirstPartUUID,
    WfoTableColumnConfig,
    csvDownloadHandlerSync,
    getCsvFileNameWithDate,
    getPageInfoForSyncExport,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ProductType,
    SurfNmsServiceStatusBadge,
    WfoNestedTable,
    mapNmsPortsToNmsPortTableListItems,
} from '@/components';
import { PORT_SPEED_VCG } from '@/constants-surf';
import { NmsChassisPort, NmsPortTableColumns } from '@/types';

import { portComparator } from '../utils';
import { SurfActionsTableCell, SurfPortDescription } from './Ports';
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
    const router = useRouter();
    const { chassisNameQuery } = router.query;
    const { showToastMessage } = useShowToastMessage();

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
            width: '50',
            isFilterable: false,
            isSortable: false,
            renderData: (cellValue) => (
                <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
            ),
        },
        subscriptionId: {
            columnType: ColumnType.DATA,
            label: t('subscriptionId'),
            width: '75',
            renderData: (value) => value && <WfoFirstPartUUID UUID={value} />,
            renderTooltip: (value) => value ?? '',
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
        maintenanceModeContextMenu: {
            columnType: ColumnType.CONTROL,
            width: '80px',
            renderControl: ({ subscriptionId, speed, isInMaintenanceMode }) => (
                <SurfActionsTableCell
                    subscriptionId={subscriptionId}
                    speed={speed}
                    isInMaintenanceMode={isInMaintenanceMode}
                />
            ),
        },
    };

    const mappedData = mapNmsPortsToNmsPortTableListItems(ports);
    const sortedData = mappedData.toSorted((left, right) =>
        portComparator(left.port, right.port),
    );

    const startExport = () => {
        csvDownloadHandlerSync(
            sortedData,
            (data) =>
                data.map(
                    ({
                        port,
                        status,
                        subscriptionId,
                        description,
                        speed,
                        patch,
                        isInMaintenanceMode,
                    }) => ({
                        port,
                        status: status ?? '',
                        subscriptionId,
                        description,
                        speed,
                        patch,
                        isInMaintenanceMode,
                    }),
                ),
            (data) => getPageInfoForSyncExport(data.length),
            [
                'customer',
                'productType',
                ...Object.keys(columns).filter(
                    (colKey) => colKey !== 'customer',
                ),
            ],
            getCsvFileNameWithDate(
                `Chassis Detail (${chassisNameQuery}) - Ports`,
            ),
            showToastMessage,
            t,
        );
    };

    return (
        <>
            <EuiSpacer size="m" />

            <EuiFlexGroup justifyContent="flexEnd">
                <EuiButtonEmpty size="xs" onClick={startExport}>
                    Export DUMMY
                </EuiButtonEmpty>
            </EuiFlexGroup>

            <EuiSpacer size="xs" />

            <WfoNestedTable
                data={sortedData}
                columnConfig={columns}
                canExpandPredicate={(row) => !!row.subscriptionId}
                isLoading={isFetching}
                uniqueRowId="port"
            >
                {(row) =>
                    row.subscriptionId && (
                        <SurfChassisPortVlanRangesTable
                            key={row.port}
                            subscriptionId={row.subscriptionId}
                        />
                    )
                }
            </WfoNestedTable>
        </>
    );
};
