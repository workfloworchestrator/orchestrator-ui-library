import { GnmiMetricMessage } from '@/rtk/endpoints/gnmiWebsocket';
import { NmsPortTableColumns, NmsServiceStatus } from '@/types';

const getMetricNumberValue = (
    metric?: GnmiMetricMessage,
): number | undefined => {
    if (!metric) return undefined;
    const value = Number(metric.value);
    return Number.isFinite(value) ? value : undefined;
};

const getTrafficScalarValue = (
    metric?: GnmiMetricMessage,
): string | number | undefined => {
    if (!metric) return undefined;
    if (typeof metric.rate === 'string' || typeof metric.rate === 'number') {
        return metric.rate;
    }
    if (typeof metric.value === 'string' || typeof metric.value === 'number') {
        return metric.value;
    }
    return undefined;
};

export function mergePortsWithStatus(
    ports: NmsPortTableColumns[],
    portStatuses: GnmiMetricMessage[],
    powerMetrics: GnmiMetricMessage[] = [],
    trafficMetrics: GnmiMetricMessage[] = [],
): NmsPortTableColumns[] {
    return ports.map((port) => {
        const filteredPortStatuses = portStatuses.filter((portStatus) =>
            portStatus.interface.includes(port.port),
        );
        const filteredPowerMetrics = powerMetrics.filter((powerMetric) =>
            powerMetric.component?.includes(port.port),
        );
        const filteredTrafficMetrics = trafficMetrics.filter((trafficMetric) =>
            trafficMetric.interface.includes(port.port),
        );

        const getByType = (
            type: string,
            filteredItems: GnmiMetricMessage[],
        ): GnmiMetricMessage | undefined => {
            return filteredItems.find((portStatus) => portStatus.type === type);
        };

        const latestAdminStatus = getByType(
            'admin-status',
            filteredPortStatuses,
        );
        const latestOperationalStatus = getByType(
            'oper-status',
            filteredPortStatuses,
        );
        const latestTxPower = getByType('rx', filteredPowerMetrics);
        const latestRxPower = getByType('tx', filteredPowerMetrics);
        const latestInTraffic = getByType('in-octets', filteredTrafficMetrics);
        const latestOutTraffic = getByType(
            'out-octets',
            filteredTrafficMetrics,
        );

        return {
            ...port,
            status: {
                adminStatus:
                    latestAdminStatus?.value ?? NmsServiceStatus.NOT_AVAILABLE,
                operationalStatus:
                    latestOperationalStatus?.value ??
                    NmsServiceStatus.NOT_AVAILABLE,
                txPower: getMetricNumberValue(latestTxPower),
                rxPower: getMetricNumberValue(latestRxPower),
                inTraffic: getTrafficScalarValue(latestInTraffic),
                outTraffic: getTrafficScalarValue(latestOutTraffic),
            },
        };
    });
}

export const formatTrafficRateFromWs = (
    rateValue?: string | number,
    unitFormat: 'short' | 'long' = 'short',
) => {
    if (rateValue === undefined) return NmsServiceStatus.NOT_AVAILABLE;

    if (typeof rateValue === 'string') {
        const parsed = Number(rateValue);
        if (!Number.isFinite(parsed)) {
            return rateValue;
        }
    }

    const rateOctetsPerSec = Number(rateValue);
    if (!Number.isFinite(rateOctetsPerSec) || rateOctetsPerSec <= 0) {
        return unitFormat === 'long' ? '0.0 Kbit/s' : '0.0K';
    }

    const bitsPerSec = rateOctetsPerSec * 8;
    const G_BIT = Math.pow(10, 9);
    const M_BIT = Math.pow(10, 6);
    const K_BIT = Math.pow(10, 3);
    const decimals = 1;

    if (bitsPerSec >= G_BIT) {
        return unitFormat === 'long'
            ? `${(bitsPerSec / G_BIT).toFixed(decimals)} Gbit/s`
            : `${(bitsPerSec / G_BIT).toFixed(decimals)}G`;
    }
    if (bitsPerSec >= M_BIT) {
        return unitFormat === 'long'
            ? `${(bitsPerSec / M_BIT).toFixed(decimals)} Mbit/s`
            : `${(bitsPerSec / M_BIT).toFixed(decimals)}M`;
    }
    return unitFormat === 'long'
        ? `${(bitsPerSec / K_BIT).toFixed(decimals)} Kbit/s`
        : `${(bitsPerSec / K_BIT).toFixed(decimals)}K`;
};

export const formatTrafficBadgeValue = (value?: string | number) =>
    formatTrafficRateFromWs(value);

export const formatTrafficTooltipValue = (value?: string | number) =>
    formatTrafficRateFromWs(value, 'long');
