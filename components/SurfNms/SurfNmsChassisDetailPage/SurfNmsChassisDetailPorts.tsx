import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiButtonEmpty, EuiFlexGroup, EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    StringifyObject,
    WfoFirstPartUUID,
    WfoTableColumnConfig,
    csvDownloadHandlerSync,
    getCsvFileNameWithDate,
    getPageInfoForSyncExport,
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
    const tCommon = useTranslations('common');
    const router = useRouter();
    const { chassisNameQuery } = router.query;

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

    const csvDataMapper = (
        data: NmsPortTableColumns[],
    ): StringifyObject<NmsPortTableColumns>[] =>
        data.map((nmsPortTableColumns) => ({
            port: nmsPortTableColumns.port,
            status: nmsPortTableColumns.status ?? '',
            subscriptionId: nmsPortTableColumns.subscriptionId,
            description: nmsPortTableColumns.description,
            speed: nmsPortTableColumns.speed,
            patch: nmsPortTableColumns.patch,
            isInMaintenanceMode:
                nmsPortTableColumns.isInMaintenanceMode.toString(),
        }));
    const csvKeyOrder = [
        'customer',
        'productType',
        'port',
        'status',
        'subscriptionId',
        'description',
        'speed',
        'patch',
    ];
    const startExport = () => {
        csvDownloadHandlerSync(
            sortedData,
            csvDataMapper,
            (data) => getPageInfoForSyncExport(data.length),
            csvKeyOrder,
            getCsvFileNameWithDate(
                `Chassis Detail (${chassisNameQuery}) - Ports`,
            ),
        );
    };

    return (
        <>
            <EuiSpacer size="m" />

            <EuiFlexGroup justifyContent="flexEnd">
                <EuiButtonEmpty size="xs" onClick={startExport}>
                    {tCommon('export')}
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
