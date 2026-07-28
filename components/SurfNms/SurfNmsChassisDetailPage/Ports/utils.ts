import { GnmiMessage } from '@/rtk/endpoints/gnmiWebsocket';
import { NmsPortStatuses, NmsServiceStatus } from '@/types';

const getMetricNumberValue = (metric?: GnmiMessage): number | undefined => {
    if (!metric) return undefined;
    const value = Number(metric.value);
    return Number.isFinite(value) ? value : undefined;
};

const getTrafficScalarValue = (metric?: GnmiMessage): number | undefined => {
    if (!metric) return undefined;
    if (typeof metric.rate === 'number') {
        return metric.rate;
    }
    const numValue = Number(metric.value);
    return Number.isFinite(numValue) ? numValue : undefined;
};

type PortWithStatus<T> = T & { status: NmsPortStatuses };

export function mergePortsWithStatus<T>(
    ports: T[],
    portStatuses: GnmiMessage[],
    powerMetrics: GnmiMessage[] = [],
    trafficMetrics: GnmiMessage[] = [],
    getPortKey: (port: T) => string,
): PortWithStatus<T>[] {
    return ports.map((port) => {
        const portKeyLower = getPortKey(port).toLowerCase();
        const matches = (value: string | undefined) =>
            value?.toLowerCase().includes(portKeyLower) ?? false;

        const filteredPortStatuses = portStatuses.filter((portStatus) =>
            matches(portStatus.interface),
        );
        const filteredPowerMetrics = powerMetrics.filter((powerMetric) =>
            matches(powerMetric.component),
        );
        const filteredTrafficMetrics = trafficMetrics.filter((trafficMetric) =>
            matches(trafficMetric.interface),
        );

        const getByType = <T extends GnmiMessage>(
            type: string,
            filteredItems: T[],
        ): T | undefined => {
            return filteredItems.find((item) => item.type === type);
        };

        const latestAdminStatus = getByType(
            'admin-status',
            filteredPortStatuses,
        );
        const latestOperationalStatus = getByType(
            'oper-status',
            filteredPortStatuses,
        );
        const latestTxPower = getByType('tx', filteredPowerMetrics);
        const latestRxPower = getByType('rx', filteredPowerMetrics);
        const latestInTraffic = getByType('in-octets', filteredTrafficMetrics);
        const latestOutTraffic = getByType(
            'out-octets',
            filteredTrafficMetrics,
        );

        return {
            ...port,
            status: {
                adminStatus: latestAdminStatus?.value,
                operationalStatus: latestOperationalStatus?.value,
                txPower: getMetricNumberValue(latestTxPower),
                rxPower: getMetricNumberValue(latestRxPower),
                inTraffic: getTrafficScalarValue(latestInTraffic),
                outTraffic: getTrafficScalarValue(latestOutTraffic),
            },
        };
    });
}

export const formatToThreeDigits = (value: number): string => {
    if (Math.abs(value) >= 100) return value.toFixed(0); // 102 → "102"
    if (Math.abs(value) >= 10) return value.toFixed(1); // 10.2 → "10.2"
    return value.toFixed(2); // 1.02 → "1.02"
};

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
        return unitFormat === 'long' ? '0.00 Kbit/s' : '0.00k';
    }

    const bitsPerSec = rateOctetsPerSec * 8;
    const G_BIT = Math.pow(10, 9);
    const M_BIT = Math.pow(10, 6);
    const K_BIT = Math.pow(10, 3);

    if (bitsPerSec >= G_BIT) {
        const val = formatToThreeDigits(bitsPerSec / G_BIT);
        return unitFormat === 'long' ? `${val} Gbit/s` : `${val}G`;
    }
    if (bitsPerSec >= M_BIT) {
        const val = formatToThreeDigits(bitsPerSec / M_BIT);
        return unitFormat === 'long' ? `${val} Mbit/s` : `${val}M`;
    }

    const val = formatToThreeDigits(bitsPerSec / K_BIT);
    return unitFormat === 'long' ? `${val} Kbit/s` : `${val}k`;
};

export const formatTrafficBadgeValue = (value?: string | number) =>
    formatTrafficRateFromWs(value);

export const formatTrafficTooltipValue = (value?: string | number) =>
    formatTrafficRateFromWs(value, 'long');

export const formatPowerTooltipValue = (power?: number) =>
    power === undefined ? NmsServiceStatus.NOT_AVAILABLE : `${power} dBm`;

export const formatPowerBadgeValue = (power?: number) =>
    power === undefined
        ? NmsServiceStatus.NOT_AVAILABLE
        : formatToThreeDigits(power);
