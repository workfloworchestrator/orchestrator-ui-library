import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiButtonEmpty, EuiFlexGroup, EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    SortOrder,
    StringifyObject,
    WfoDataSorting,
    WfoFirstPartUUID,
    WfoTableColumnConfig,
    getCsvFileNameWithDate,
    initiateCsvFileDownload,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ProductType,
    WfoNestedTable,
    mapNmsPortsToNmsPortTableListItems,
} from '@/components';
import { SurfAlarmBadgeBell } from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms/SurfAlarmBadgeBell';
import { SurfNmsPortStatusBadges } from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/SurfNmsPortStatusBadges';
import { mergePortsWithStatus } from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/utils';
import { PATH_METRICS_TRAFFIC, PORT_SPEED_VCG } from '@/constants-surf';
import { useGetSurfConfig } from '@/contexts';
import {
    useStreamMetricsQuery,
    useStreamPhysicalChannel,
    useStreamPortStatus,
} from '@/rtk/endpoints/gnmiWebsocket';
import {
    NmsChassisPort,
    NmsPortTableColumns,
    ZabbixAlarmsColumns,
} from '@/types';
import { sortPortListItems } from '@/utils';

import { addInterfacePrefixToPorts } from '../utils';
import { SurfActionsTableCell, SurfPortDescription } from './Ports';
import { SurfChassisPortVlanRangesTable } from './SurfChassisPortVlanRangesTable';

export type SurfNmsChassisDetailPortsProps = {
    ports: NmsChassisPort[];
    alarms: ZabbixAlarmsColumns[];
    alarmsIsLoading?: boolean;
    isFetching: boolean;
};

export const SurfNmsChassisDetailPorts: FC<SurfNmsChassisDetailPortsProps> = ({
    ports,
    isFetching,
    alarms,
    alarmsIsLoading,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');
    const tCommon = useTranslations('common');
    const router = useRouter();
    const { chassisNameQuery } = router.query;
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const interfaces = addInterfacePrefixToPorts(ports ?? []);
    const portsCount = ports.length;
    const { data: portStatuses = [], isFetching: statusesFetching } =
        useStreamPortStatus(interfaces, portsCount, `${chassisNameQuery}`);
    const statusesLoading =
        portStatuses.length < portsCount * 2 || statusesFetching;
    const { data: powerMetrics = [], isFetching: powerFetching } =
        useStreamPhysicalChannel(interfaces, portsCount, `${chassisNameQuery}`);
    const powerLoading = powerMetrics.length < portsCount * 2 || powerFetching;
    const { data: trafficMetrics = [], isFetching: trafficFetching } =
        useStreamMetricsQuery({
            interfaces,
            portsAmount: portsCount,
            chassisName: `${chassisNameQuery}`,
            gnmiWebsocketUrl,
            pathMetricType: PATH_METRICS_TRAFFIC,
        });
    const trafficLoading =
        trafficMetrics.length < portsCount * 2 || trafficFetching;

    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<NmsPortTableColumns>
    >({
        field: 'port',
        sortOrder: SortOrder.ASC,
    });

    const columns: WfoTableColumnConfig<NmsPortTableColumns> = {
        port: {
            columnType: ColumnType.DATA,
            label: t('port'),
            width: '60px',
            isFilterable: false,
            isSortable: true,
        },
        alarmSeverity: {
            columnType: ColumnType.DATA,
            label: t('alarm'),
            width: '60px',
            renderData: (_, row) => {
                const alarm = alarms.find((alarm) =>
                    alarm.interface?.includes(row.port),
                );
                return (
                    <SurfAlarmBadgeBell
                        alarm={alarm}
                        isLoading={alarmsIsLoading}
                        hasExtraIcon
                    />
                );
            },
        },
        ...(gnmiWebsocketUrl &&
            gnmiWebsocketUrl !== 'DISABLED' && {
                status: {
                    columnType: ColumnType.DATA,
                    label: t('status'),
                    width: '325px',
                    isFilterable: false,
                    isSortable: false,
                    renderData: (
                        {
                            adminStatus,
                            operationalStatus,
                            txPower,
                            rxPower,
                            inTraffic,
                            outTraffic,
                        },
                        row,
                    ) => (
                        <SurfNmsPortStatusBadges
                            interfaceName={row.port}
                            adminStatus={adminStatus}
                            operationalStatus={operationalStatus}
                            statusesLoading={statusesLoading}
                            txPower={txPower}
                            rxPower={rxPower}
                            powerLoading={powerLoading}
                            inTraffic={inTraffic}
                            outTraffic={outTraffic}
                            trafficLoading={trafficLoading}
                        />
                    ),
                },
            }),
        subscriptionId: {
            columnType: ColumnType.DATA,
            label: t('subscriptionId'),
            width: '105px',
            renderData: (value) => value && <WfoFirstPartUUID UUID={value} />,
            renderTooltip: (value) => value ?? '',
        },
        description: {
            columnType: ColumnType.DATA,
            label: t('description'),
            width: '500px',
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
            width: '175px',
            isFilterable: false,
            isSortable: false,
        },
        patch: {
            columnType: ColumnType.DATA,
            label: t('patch'),
            width: '350px',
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
    const sortedData = sortPortListItems(
        mappedData ? [...mappedData] : [],
        dataSorting,
    );

    const portsWithStatuses = mergePortsWithStatus(
        sortedData,
        portStatuses,
        powerMetrics,
        trafficMetrics,
        (port) => port.port,
    );

    const startExport = () => {
        const portsStringified: StringifyObject<
            Partial<NmsPortTableColumns>
        >[] = portsWithStatuses.map((nmsPort) => ({
            port: nmsPort.port,
            adminStatus: nmsPort.status.adminStatus,
            operationalStatus: nmsPort.status.operationalStatus,
            subscriptionId: nmsPort.subscriptionId ?? '',
            description: nmsPort.description,
            speed: nmsPort.speed,
            patch: nmsPort.patch,
            isInMaintenanceMode: (
                nmsPort.isInMaintenanceMode && nmsPort.speed === PORT_SPEED_VCG
            ).toString(),
        }));
        const csvKeyOrder = [
            'customer',
            'productType',
            'port',
            'adminStatus',
            'operationalStatus',
            'subscriptionId',
            'description',
            'speed',
            'patch',
        ];

        initiateCsvFileDownload(
            portsStringified,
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
                data={portsWithStatuses}
                columnConfig={columns}
                canExpandPredicate={(row) => !!row.subscriptionId}
                isLoading={isFetching}
                uniqueRowId="port"
                dataSorting={[dataSorting]}
                onUpdateDataSorting={(currentSort) => {
                    setDataSorting(currentSort);
                }}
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
