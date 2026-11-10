import React, { FC, useMemo, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import {
    EuiButtonEmpty,
    EuiCallOut,
    EuiFlexGroup,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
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
    SurfNmsPowerBadgeGroup,
    SurfNmsStatusBadgeGroup,
    SurfNmsTrafficBadgeGroup,
    WfoInnerTable,
    WfoNestedTable,
    mapNmsPortsToNmsPortTableListItems,
    mapNmsSubscriptionToNmsVlanListItems,
} from '@/components';
import { SurfAlarmBadgeBell } from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms/SurfAlarmBadgeBell';
import {
    isAggregationPort,
    mergePortsWithStatus,
    normalizePortName,
} from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/utils';
import { PORT_SPEED_VCG } from '@/constants-surf';
import { useGnmiWebsocketEnabled } from '@/contexts';
import {
    useStreamPhysicalChannel,
    useStreamPortStatus,
    useStreamTrafficByInterface,
} from '@/rtk/endpoints/gnmiWebsocket';
import { useVlansForPortSubscriptions } from '@/rtk/endpoints/vlanRangesForPort';
import {
    NmsChassisPort,
    NmsChassisPortRowKind,
    NmsPortTableColumns,
    ZabbixAlarmsColumns,
} from '@/types';
import { SUBSCRIPTION_ID_FIELD, sortPortListItems } from '@/utils';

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
    const gnmiWebsocketEnabled = useGnmiWebsocketEnabled();

    const servicePortSubscriptionIds = useMemo(
        () => [
            ...new Set(
                ports.flatMap((port) =>
                    port.rowKind === NmsChassisPortRowKind.PORT &&
                    port.subscriptionId
                        ? [port.subscriptionId]
                        : [],
                ),
            ),
        ],
        [ports],
    );
    const {
        portVlans,
        isLoading: servicesLoading,
        retry,
    } = useVlansForPortSubscriptions(servicePortSubscriptionIds);

    const chassisName = useMemo(() => {
        if (!router.isReady) return '';
        const value = router.query.chassisNameQuery;
        return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
    }, [router.isReady, router.query.chassisNameQuery]);

    const interfaces = useMemo(
        () => [
            ...new Set(
                (ports ?? [])
                    .map((port) => normalizePortName(port.name))
                    .filter(Boolean),
            ),
        ],
        [ports],
    );

    const portsCount = interfaces.length;

    const shouldSubscribe = router.isReady && !!chassisName && portsCount > 0;

    const stableInterfaces = shouldSubscribe ? interfaces : [];
    const stableChassisName = shouldSubscribe ? chassisName : '';

    const { data: portStatuses = [], isFetching: statusesFetching } =
        useStreamPortStatus(stableInterfaces, portsCount, stableChassisName);

    const statusesLoading = shouldSubscribe && statusesFetching;

    // Aggregation ports have no Rx/Tx, so it is not requested for them
    const powerInterfaces = stableInterfaces.filter(
        (portInterface) => !isAggregationPort(portInterface),
    );
    const { data: powerMetrics = [], isFetching: powerFetching } =
        useStreamPhysicalChannel(
            powerInterfaces,
            powerInterfaces.length,
            stableChassisName,
        );

    const powerLoading = shouldSubscribe && powerFetching;

    const { data: trafficMetrics = [], isFetching: trafficFetching } =
        useStreamTrafficByInterface(
            stableInterfaces,
            portsCount,
            stableChassisName,
        );

    const trafficLoading = shouldSubscribe && trafficFetching;

    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<NmsPortTableColumns>
    >({
        field: SUBSCRIPTION_ID_FIELD,
        sortOrder: SortOrder.ASC,
    });

    const columns: WfoTableColumnConfig<NmsPortTableColumns> = {
        port: {
            columnType: ColumnType.DATA,
            label: t('port'),
            width: '95px',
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
        ...(gnmiWebsocketEnabled && {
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
                    <EuiFlexGroup gutterSize="xs" responsive={false}>
                        <SurfNmsStatusBadgeGroup
                            adminStatus={adminStatus}
                            operationalStatus={operationalStatus}
                            statusesLoading={statusesLoading}
                        />
                        <SurfNmsPowerBadgeGroup
                            txPower={txPower}
                            rxPower={rxPower}
                            powerLoading={powerLoading}
                            notApplicableMessage={
                                isAggregationPort(row.port)
                                    ? t('aggregationPortPowerNotApplicable')
                                    : undefined
                            }
                        />
                        <SurfNmsTrafficBadgeGroup
                            inTraffic={inTraffic}
                            outTraffic={outTraffic}
                            trafficLoading={trafficLoading}
                        />
                    </EuiFlexGroup>
                ),
            },
        }),
        subscriptionId: {
            columnType: ColumnType.DATA,
            label: t('subscriptionId'),
            width: '150px',
            isSortable: true,
            renderData: (value) => value && <WfoFirstPartUUID UUID={value} />,
            renderTooltip: (value, row) =>
                row.rowKind === NmsChassisPortRowKind.CORELINK_MEMBER
                    ? `${t('corelinkSubscriptionId')}: ${value ?? ''}`
                    : (value ?? ''),
        },
        description: {
            columnType: ColumnType.DATA,
            label: t('description'),
            width: '500px',
            isFilterable: false,
            isSortable: false,
            renderData: (value, record) => {
                const isLinkMember =
                    record.rowKind === NmsChassisPortRowKind.CORELINK_MEMBER;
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

    const memberColumns: WfoTableColumnConfig<NmsPortTableColumns> = {
        expandButton: {
            columnType: ColumnType.CONTROL,
            renderControl: () => null,
        },
        port: columns.port,
        alarmSeverity: columns.alarmSeverity,
        ...(gnmiWebsocketEnabled && { status: columns.status }),
        subscriptionId: columns.subscriptionId,
        description: columns.description,
        speed: columns.speed,
        patch: columns.patch,
    };

    const startExport = () => {
        const portsStringified: StringifyObject<
            Partial<NmsPortTableColumns>
        >[] = portsWithStatuses.map((nmsPort) => ({
            port: nmsPort.port,
            ...(gnmiWebsocketEnabled && {
                adminStatus: nmsPort.status.adminStatus,
                operationalStatus: nmsPort.status.operationalStatus,
            }),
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
            ...(gnmiWebsocketEnabled
                ? ['adminStatus', 'operationalStatus']
                : []),
            'subscriptionId',
            'description',
            'speed',
            'patch',
        ];

        initiateCsvFileDownload(
            portsStringified,
            csvKeyOrder,
            getCsvFileNameWithDate(`Chassis Detail (${chassisName}) - Ports`),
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

            {servicesLoading && (
                <EuiText size="s" role="status">
                    <p>{t('servicesLoading')}</p>
                </EuiText>
            )}
            {portsWithStatuses
                .filter(
                    (row) =>
                        row.rowKind === NmsChassisPortRowKind.PORT &&
                        row.subscriptionId &&
                        portVlans[row.subscriptionId]?.isError,
                )
                .map((row) => (
                    <React.Fragment key={row.rowId}>
                        <EuiCallOut
                            color="danger"
                            iconType="alert"
                            title={t('servicesLoadError', { port: row.port })}
                        >
                            <EuiButtonEmpty
                                onClick={() =>
                                    row.subscriptionId &&
                                    retry(row.subscriptionId)
                                }
                            >
                                {t('retryServices')}
                            </EuiButtonEmpty>
                        </EuiCallOut>
                        <EuiSpacer size="s" />
                    </React.Fragment>
                ))}

            <WfoNestedTable
                data={portsWithStatuses}
                columnConfig={columns}
                canExpandPredicate={(row) =>
                    row.rowKind === NmsChassisPortRowKind.AGGREGATE
                        ? portsWithStatuses.some(
                              (member) => member.parentRowId === row.rowId,
                          )
                        : row.rowKind === NmsChassisPortRowKind.PORT &&
                          !!row.subscriptionId &&
                          mapNmsSubscriptionToNmsVlanListItems(
                              portVlans[row.subscriptionId]?.data,
                          ).length > 0
                }
                isLoading={isFetching}
                uniqueRowId="rowId"
                dataSorting={[dataSorting]}
                onUpdateDataSorting={(currentSort) => {
                    setDataSorting(currentSort);
                }}
            >
                {(row) =>
                    row.rowKind === NmsChassisPortRowKind.AGGREGATE ? (
                        <WfoInnerTable
                            data={portsWithStatuses.filter(
                                (member) => member.parentRowId === row.rowId,
                            )}
                            columnConfig={{
                                ...memberColumns,
                                port: {
                                    ...columns.port,
                                    columnType: ColumnType.DATA,
                                    label: t('port'),
                                    isSortable: false,
                                    renderTooltip: (value) => value,
                                },
                                description: {
                                    ...columns.description,
                                    columnType: ColumnType.DATA,
                                    label: t('description'),
                                    width: '100%',
                                },
                                subscriptionId: {
                                    ...columns.subscriptionId,
                                    columnType: ColumnType.DATA,
                                    label: t('corelinkSubscriptionId'),
                                    isSortable: false,
                                },
                            }}
                            isLoading={isFetching}
                        />
                    ) : (
                        row.subscriptionId && (
                            <SurfChassisPortVlanRangesTable
                                key={row.rowId}
                                subscriptionId={row.subscriptionId}
                            />
                        )
                    )
                }
            </WfoNestedTable>
        </>
    );
};
