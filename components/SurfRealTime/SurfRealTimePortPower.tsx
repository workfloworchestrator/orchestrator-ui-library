import React from 'react';
import { FC } from 'react';

import { useGetSubscriptionDetailQuery } from '@orchestrator-ui/orchestrator-ui-components';

import { useGetImsServiceByImsServiceIdQuery } from '@/rtk';
import { useStreamPhysicalChannel } from '@/rtk/endpoints/gnmiWebsocket';
import { NmsServiceStatus } from '@/types';

import {
    getNodeDetailsFromSubscriptionDetail,
    useSurfRealTimePorts,
} from './utils';

interface SurfRealTimePortPowerProps {
    subscriptionId: string;
}

type GnmiPowerMetricMessage = {
    type: string;
    value?: string | number;
    rate?: string | number;
};

const isTxPowerMetric = (metricType: string) => {
    const type = metricType.toLowerCase();
    if (type === 'tx') return true;
    return (
        type.includes('power') &&
        (type.includes('tx') ||
            type.includes('transmit') ||
            type.includes('output'))
    );
};

const isRxPowerMetric = (metricType: string) => {
    const type = metricType.toLowerCase();
    if (type === 'rx') return true;
    return (
        type.includes('power') &&
        (type.includes('rx') ||
            type.includes('receive') ||
            type.includes('input'))
    );
};

const getPowerValue = (metric?: GnmiPowerMetricMessage) => {
    if (!metric) return undefined;
    const numeric = Number(metric.rate ?? metric.value);
    return Number.isFinite(numeric) ? numeric : undefined;
};

const formatPowerValue = (value?: number) => {
    if (value === undefined) return NmsServiceStatus.NOT_AVAILABLE;
    return `${value.toFixed(1)} dBm`;
};

export const SurfRealTimePortPower: FC<SurfRealTimePortPowerProps> = ({
    subscriptionId,
}) => {
    const { data } = useGetSubscriptionDetailQuery({
        subscriptionId,
    });

    const subscriptionDetail = data?.subscription;
    const nodeDetails =
        getNodeDetailsFromSubscriptionDetail(subscriptionDetail);
    const imsId = nodeDetails?.ImsCircuitId?.toString() || '';
    const nodeId = nodeDetails?.Node?.toString() || '';
    const { data: imsServiceData } = useGetImsServiceByImsServiceIdQuery(imsId);

    const ports = useSurfRealTimePorts({
        endpoints: imsServiceData?.endpoints,
    });

    const { data: powerMetrics = [], isLoading } = useStreamPhysicalChannel(
        ports,
        ports.length,
        `${nodeId}`,
    );
    const metricsFetching = isLoading || ports.length <= 0;
    const latestMetrics = [...powerMetrics].reverse();

    const latestTxPower = latestMetrics.find((metric) =>
        isTxPowerMetric(metric.type),
    );
    const latestRxPower = latestMetrics.find((metric) =>
        isRxPowerMetric(metric.type),
    );

    const txPower = metricsFetching
        ? NmsServiceStatus.NOT_AVAILABLE
        : formatPowerValue(getPowerValue(latestTxPower));
    const rxPower = metricsFetching
        ? NmsServiceStatus.NOT_AVAILABLE
        : formatPowerValue(getPowerValue(latestRxPower));

    return (
        <span>
            <strong>TX</strong> {txPower} / <strong>RX</strong> {rxPower}
        </span>
    );
};
