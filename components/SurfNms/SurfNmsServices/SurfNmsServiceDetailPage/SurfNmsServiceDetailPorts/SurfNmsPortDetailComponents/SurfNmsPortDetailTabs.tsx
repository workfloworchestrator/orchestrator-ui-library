import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiPanel, EuiSpacer, EuiTab } from '@elastic/eui';
import type { RenderableFieldValue } from '@orchestrator-ui/orchestrator-ui-components';
import {
    WfoTabs,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfKeyValueProductBlockSection,
    SurfNmsPowerBadgeGroup,
    SurfNmsStatusBadgeGroup,
    SurfNmsTrafficBadgeGroup,
    getNmsMetricStyles,
} from '@/components';
import { PATH_NMS_CHASSIS } from '@/constants-surf';
import { useGnmiWebsocketEnabled } from '@/contexts';
import { NmsPortDetailType, NmsPortStatuses } from '@/types';

import { getSurfNmsServicesPortStyles } from '../styles';
import type { NmsPhysicalPortDetail, NmsPortDetail } from '../types';
import { SurfNmsIpConfigFieldValues } from './SurfNmsIpConfigFieldValues';
import { SurfNmsIpPrefixesList } from './SurfNmsIpPrefixesList';
import { PORT_TYPE_CAPABILITIES, PortMetricKind } from './portTypeCapabilities';
import { PortDetailMetricsLoading } from './usePortDetailMetrics';

export type NmsPortDetailWithStatus = NmsPhysicalPortDetail & {
    status: NmsPortStatuses;
};

interface SurfNmsPortDetailTabsProps {
    ports: NmsPortDetail[];
    portsWithStatuses: NmsPortDetailWithStatus[];
    loading: PortDetailMetricsLoading;
}

/*
 * One tab per entry in the card's ports list. Physical ports are numbered in
 * order; the IP config and IP prefixes entries get a fixed label. Realtime
 * status is looked up per physical port by id.
 */
type PortDetailTab = {
    key: string;
    label: string;
    portDetail: NmsPortDetail;
};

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

    const { type, status, node, physicalPort } = selectedPort;
    const {
        interface: portInterface,
        connector,
        fiberType,
        patch,
    } = selectedPort.type === NmsPortDetailType.SERVICE_PORT
        ? selectedPort
        : {};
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

const SurfNmsPortDetailTabContent: FC<{
    portDetail: NmsPortDetail;
    portsWithStatuses: NmsPortDetailWithStatus[];
    loading: PortDetailMetricsLoading;
}> = ({ portDetail, portsWithStatuses, loading }) => {
    switch (portDetail.type) {
        case NmsPortDetailType.IP_CONFIG:
            return <SurfNmsIpConfigFieldValues ipConfig={portDetail} />;
        case NmsPortDetailType.IP_PREFIXES:
            return <SurfNmsIpPrefixesList ipPrefixes={portDetail} />;
        default: {
            const selectedPort = portsWithStatuses.find(
                (port) => port.id === portDetail.id,
            );
            return selectedPort ? (
                <SurfNmsPortDetailFieldValues
                    selectedPort={selectedPort}
                    statusesLoading={loading.status}
                    powerLoading={loading.power}
                    trafficLoading={loading.traffic}
                />
            ) : null;
        }
    }
};

export const SurfNmsServicePortTabs: FC<SurfNmsPortDetailTabsProps> = ({
    ports,
    portsWithStatuses,
    loading,
}) => {
    const t = useTranslations('nms.services.ports');
    const { euiTabStyle, euiPanelStyle, tabContainerStyle } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);

    let physicalPortIndex = 0;
    const tabs: PortDetailTab[] = ports.map((portDetail) => {
        switch (portDetail.type) {
            case NmsPortDetailType.IP_CONFIG:
                return {
                    key: 'ip-config',
                    label: t('tabIpConfig'),
                    portDetail,
                };
            case NmsPortDetailType.IP_PREFIXES:
                return {
                    key: 'ip-prefixes',
                    label: t('tabIpPrefixes'),
                    portDetail,
                };
            default:
                physicalPortIndex += 1;
                return {
                    key: `port-${portDetail.id}`,
                    label: t('tabPort', { index: physicalPortIndex }),
                    portDetail,
                };
        }
    });

    const [selectedTabKey, setSelectedTabKey] = useState<string | undefined>(
        tabs[0]?.key,
    );

    const selectedTab =
        tabs.find((tab) => tab.key === selectedTabKey) ?? tabs[0];

    if (!selectedTab) {
        return null;
    }

    return (
        <div css={tabContainerStyle}>
            <WfoTabs expand>
                {tabs.map((tab) => (
                    <EuiTab
                        css={euiTabStyle}
                        key={tab.key}
                        onClick={() => setSelectedTabKey(tab.key)}
                        isSelected={tab.key === selectedTab.key}
                    >
                        {tab.label}
                    </EuiTab>
                ))}
            </WfoTabs>
            <EuiPanel hasBorder={false} hasShadow={false} css={euiPanelStyle}>
                <EuiSpacer size="xs" />
                <SurfNmsPortDetailTabContent
                    portDetail={selectedTab.portDetail}
                    portsWithStatuses={portsWithStatuses}
                    loading={loading}
                />
            </EuiPanel>
        </div>
    );
};
