import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiPanel, EuiSpacer, EuiTab, EuiTabs } from '@elastic/eui';
import type { RenderableFieldValue } from '@orchestrator-ui/orchestrator-ui-components';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfKeyValueProductBlockSection,
    SurfNmsPowerBadgeGroup,
    SurfNmsStatusBadgeGroup,
    SurfNmsTrafficBadgeGroup,
    getNmsMetricStyles,
} from '@/components';
import { mergePortsWithStatus } from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/utils';
import { PATH_METRICS_TRAFFIC, PATH_NMS_CHASSIS } from '@/constants-surf';
import { useGetSurfConfig } from '@/contexts';
import {
    useStreamMetricsQuery,
    useStreamPhysicalChannel,
    useStreamPortStatus,
} from '@/rtk/endpoints/gnmiWebsocket';
import { NmsPortStatuses } from '@/types';

import { getSurfNmsServicesPortStyles } from '../styles';

export type NmsPortDetail = {
    id: number;
    node: string;
    interface: string;
    physicalPort: string;
    connector?: string;
    fiberType?: string;
    patch?: string;
    portSubscriptionId: string;
};

export type NmsPortDetailWithStatus = NmsPortDetail & {
    status: NmsPortStatuses;
};

interface SurfNmsPortDetailTabsProps {
    ports: NmsPortDetail[];
}

type SurfNmsPortDetailFieldValuesProps = {
    selectedPort: NmsPortDetailWithStatus;
    statusesLoading: boolean;
    powerLoading: boolean;
    trafficLoading: boolean;
};

export const SurfNmsPortDetailFieldValues: FC<
    SurfNmsPortDetailFieldValuesProps
> = ({ selectedPort, statusesLoading, powerLoading, trafficLoading }) => {
    const t = useTranslations('nms.services.ports');
    const { metricRowStyle } = getNmsMetricStyles();

    const fieldValues: RenderableFieldValue[] = [
        {
            field: t('status'),
            value: (
                <div style={metricRowStyle}>
                    <SurfNmsStatusBadgeGroup
                        adminStatus={selectedPort?.status?.adminStatus}
                        operationalStatus={
                            selectedPort?.status?.operationalStatus
                        }
                        statusesLoading={statusesLoading}
                        fullText={true}
                    />
                </div>
            ),
        },
        {
            field: t('power'),
            value: (
                <div style={metricRowStyle}>
                    <SurfNmsPowerBadgeGroup
                        rxPower={selectedPort.status.rxPower}
                        txPower={selectedPort.status.txPower}
                        powerLoading={powerLoading}
                    />
                </div>
            ),
        },
        {
            field: t('traffic'),
            value: (
                <div style={metricRowStyle}>
                    <SurfNmsTrafficBadgeGroup
                        inTraffic={selectedPort.status.inTraffic}
                        outTraffic={selectedPort.status.outTraffic}
                        trafficLoading={trafficLoading}
                    />
                </div>
            ),
        },
        {
            field: t('node'),
            value: (
                <Link
                    href={`${PATH_NMS_CHASSIS}/${selectedPort.node.toLowerCase()}`}
                >
                    <p>{selectedPort.node.toLowerCase()}</p>
                </Link>
            ),
        },
        { field: t('interface'), value: selectedPort.interface },
        { field: t('physicalPort'), value: selectedPort.physicalPort },
        { field: t('connector'), value: selectedPort.connector },
        { field: t('fiberType'), value: selectedPort.fiberType },
        { field: t('patch'), value: selectedPort.patch },
    ];

    return <SurfKeyValueProductBlockSection fieldValues={fieldValues} />;
};

export const SurfNmsServicePortTabs: FC<SurfNmsPortDetailTabsProps> = ({
    ports,
}) => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const { euiTabStyle, euiPanelStyle, tabContainerStyle } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);

    const interfaces = ports.map((port) => port.physicalPort);
    const nodeName = ports[0]?.node ?? '';
    const portsCount = ports.length;

    const { data: portStatuses = [], isFetching: statusesFetching } =
        useStreamPortStatus(interfaces, ports.length, nodeName);
    const { data: powerMetrics = [], isFetching: powerFetching } =
        useStreamPhysicalChannel(interfaces, portsCount, nodeName);
    const { data: trafficMetrics = [], isFetching: trafficFetching } =
        useStreamMetricsQuery({
            interfaces,
            portsAmount: portsCount,
            chassisName: nodeName,
            gnmiWebsocketUrl,
            pathMetricType: PATH_METRICS_TRAFFIC,
        });

    const [selectedPortId, setSelectedPortId] = useState<number>(
        ports.length ? ports[0].id : -1,
    );

    const portsWithStatuses = mergePortsWithStatus(
        ports,
        portStatuses,
        powerMetrics,
        trafficMetrics,
        (port: NmsPortDetail) => port.physicalPort,
    );

    const selectedPort = portsWithStatuses.find(
        (port: NmsPortDetail) => port.id === selectedPortId,
    );

    if (!selectedPort || selectedPortId === -1) {
        return null;
    }

    return (
        <div css={tabContainerStyle}>
            <EuiTabs expand>
                {portsWithStatuses.map((port: NmsPortDetail, index: number) => (
                    <EuiTab
                        css={euiTabStyle}
                        key={index}
                        onClick={() => setSelectedPortId(port.id)}
                        isSelected={port.id === selectedPortId}
                    >
                        {`Port ${index + 1}`}
                    </EuiTab>
                ))}
            </EuiTabs>
            <EuiPanel hasShadow={false} css={euiPanelStyle}>
                <EuiSpacer size="xs" />
                <SurfNmsPortDetailFieldValues
                    selectedPort={selectedPort}
                    statusesLoading={statusesFetching}
                    powerLoading={powerFetching}
                    trafficLoading={trafficFetching}
                />
            </EuiPanel>
        </div>
    );
};
