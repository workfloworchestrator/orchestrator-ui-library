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
import { PATH_NMS_CHASSIS } from '@/constants-surf';
import { useGnmiWebsocketEnabled } from '@/contexts';
import { NmsPortStatuses, NmsPortType } from '@/types';

import { getSurfNmsServicesPortStyles } from '../styles';
import { PORT_TYPE_CAPABILITIES, PortMetricKind } from './portTypeCapabilities';
import { PortDetailMetricsLoading } from './usePortDetailMetrics';

export type NmsPortDetail = {
    type: NmsPortType;
    id: number;
    node: string;
    physicalPort: string;
    portSubscriptionId: string;
    interface?: string;
    connector?: string;
    fiberType?: string;
    patch?: string;
};

export type NmsPortDetailWithStatus = NmsPortDetail & {
    status: NmsPortStatuses;
};

interface SurfNmsPortDetailTabsProps {
    portsWithStatuses: NmsPortDetailWithStatus[];
    loading: PortDetailMetricsLoading;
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
    const gnmiWebsocketEnabled = useGnmiWebsocketEnabled();

    const {
        type,
        status,
        node,
        interface: portInterface,
        physicalPort,
        connector,
        fiberType,
        patch,
    } = selectedPort;
    const lowerCaseNode = node.toLowerCase();
    const { metrics, fields } = PORT_TYPE_CAPABILITIES[type];

    const fieldValues: RenderableFieldValue[] = [];

    if (gnmiWebsocketEnabled && metrics.has(PortMetricKind.STATUS)) {
        fieldValues.push({
            field: t('status'),
            value: (
                <div style={metricRowStyle}>
                    <SurfNmsStatusBadgeGroup
                        adminStatus={status?.adminStatus}
                        operationalStatus={status?.operationalStatus}
                        statusesLoading={statusesLoading}
                        fullText={true}
                    />
                </div>
            ),
        });
    }

    if (gnmiWebsocketEnabled && metrics.has(PortMetricKind.POWER)) {
        fieldValues.push({
            field: t('power'),
            value: (
                <div style={metricRowStyle}>
                    <SurfNmsPowerBadgeGroup
                        rxPower={status.rxPower}
                        txPower={status.txPower}
                        powerLoading={powerLoading}
                    />
                </div>
            ),
        });
    }

    if (gnmiWebsocketEnabled && metrics.has(PortMetricKind.TRAFFIC)) {
        fieldValues.push({
            field: t('traffic'),
            value: (
                <div style={metricRowStyle}>
                    <SurfNmsTrafficBadgeGroup
                        inTraffic={status.inTraffic}
                        outTraffic={status.outTraffic}
                        trafficLoading={trafficLoading}
                    />
                </div>
            ),
        });
    }

    fieldValues.push({
        field: t('node'),
        value: (
            <Link href={`${PATH_NMS_CHASSIS}/${lowerCaseNode}`}>
                <p>{lowerCaseNode}</p>
            </Link>
        ),
    });

    if (fields.has('interface')) {
        fieldValues.push({ field: t('interface'), value: portInterface });
    }
    fieldValues.push({ field: t('physicalPort'), value: physicalPort });
    if (fields.has('connector')) {
        fieldValues.push({ field: t('connector'), value: connector });
    }
    if (fields.has('fiberType')) {
        fieldValues.push({ field: t('fiberType'), value: fiberType });
    }
    if (fields.has('patch')) {
        fieldValues.push({ field: t('patch'), value: patch });
    }

    return <SurfKeyValueProductBlockSection fieldValues={fieldValues} />;
};

export const SurfNmsServicePortTabs: FC<SurfNmsPortDetailTabsProps> = ({
    portsWithStatuses,
    loading,
}) => {
    const { euiTabStyle, euiPanelStyle, tabContainerStyle } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);

    const [selectedPortId, setSelectedPortId] = useState<number>(
        portsWithStatuses.length ? portsWithStatuses[0].id : -1,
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
                    statusesLoading={loading.status}
                    powerLoading={loading.power}
                    trafficLoading={loading.traffic}
                />
            </EuiPanel>
        </div>
    );
};
