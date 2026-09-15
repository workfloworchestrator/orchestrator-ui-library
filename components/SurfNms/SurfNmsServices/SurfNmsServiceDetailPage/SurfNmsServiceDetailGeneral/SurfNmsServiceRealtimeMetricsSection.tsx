import React, { FC, ReactNode } from 'react';

import { useTranslations } from 'next-intl';

import { SubscriptionKeyValueBlock } from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsPowerBadgeGroup,
    SurfNmsStatusBadgeGroup,
    SurfNmsTrafficBadgeGroup,
    getNmsMetricStyles,
} from '@/components';
import type { NmsPhysicalPortDetail } from '@/components';
import { useGnmiWebsocketEnabled } from '@/contexts';

import {
    PORT_TYPE_CAPABILITIES,
    PortMetricKind,
} from '../SurfNmsServiceDetailPorts/SurfNmsPortDetailComponents/portTypeCapabilities';
import { usePortDetailMetrics } from '../SurfNmsServiceDetailPorts/SurfNmsPortDetailComponents/usePortDetailMetrics';

interface SurfNmsServiceRealtimeMetricsSectionProps {
    ports: NmsPhysicalPortDetail[];
}

const SurfNmsServiceRealtimeMetricsSectionContent: FC<
    SurfNmsServiceRealtimeMetricsSectionProps
> = ({ ports }) => {
    const t = useTranslations('nms.services.ports');
    const tGeneral = useTranslations('nms.services.general.detail');
    const { metricRowStyle } = getNmsMetricStyles();

    const { portsWithStatuses, loading } = usePortDetailMetrics(ports);
    const selectedPort = portsWithStatuses[0];

    if (!selectedPort) {
        return null;
    }

    const { status, type } = selectedPort;
    const { metrics } = PORT_TYPE_CAPABILITIES[type];

    const keyValues: { key: string; value: ReactNode }[] = [];

    if (metrics.has(PortMetricKind.STATUS)) {
        keyValues.push({
            key: t('status'),
            value: (
                <div style={metricRowStyle}>
                    <SurfNmsStatusBadgeGroup
                        adminStatus={status?.adminStatus}
                        operationalStatus={status?.operationalStatus}
                        statusesLoading={loading.status}
                        fullText={true}
                    />
                </div>
            ),
        });
    }

    if (metrics.has(PortMetricKind.POWER)) {
        keyValues.push({
            key: t('power'),
            value: (
                <div style={metricRowStyle}>
                    <SurfNmsPowerBadgeGroup
                        rxPower={status?.rxPower}
                        txPower={status?.txPower}
                        powerLoading={loading.power}
                    />
                </div>
            ),
        });
    }

    if (metrics.has(PortMetricKind.TRAFFIC)) {
        keyValues.push({
            key: t('traffic'),
            value: (
                <div style={metricRowStyle}>
                    <SurfNmsTrafficBadgeGroup
                        inTraffic={status?.inTraffic}
                        outTraffic={status?.outTraffic}
                        trafficLoading={loading.traffic}
                    />
                </div>
            ),
        });
    }

    if (keyValues.length === 0) {
        return null;
    }

    return (
        <SubscriptionKeyValueBlock
            title={tGeneral('blockTitleRealtimeMetrics')}
            keyValues={keyValues}
        />
    );
};

export const SurfNmsServiceRealtimeMetricsSection: FC<
    SurfNmsServiceRealtimeMetricsSectionProps
> = (props) => {
    const gnmiWebsocketEnabled = useGnmiWebsocketEnabled();

    return gnmiWebsocketEnabled ? (
        <SurfNmsServiceRealtimeMetricsSectionContent {...props} />
    ) : null;
};
