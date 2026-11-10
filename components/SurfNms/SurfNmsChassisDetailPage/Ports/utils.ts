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

export const normalizePortName = (name?: string): string => {
    const normalized = (name ?? '').trim().toLowerCase();
    const component = normalized.match(
        /^fpc(\d+):pic(\d+):port(\d+)(?::xcvr\d+)?$/,
    );
    if (component) return `${component[1]}/${component[2]}/${component[3]}`;
    return normalized.replace(/^(?:et|xe|ge|fe)-(?=\d+\/)/, '');
};

export const isAggregationPort = (portName: string): boolean =>
    portName.trim().toLowerCase().startsWith('ae');

type PortWithStatus<T> = T & { status: NmsPortStatuses };

export function mergePortsWithStatus<T>(
    ports: T[],
    portStatuses: GnmiMessage[],
    powerMetrics: GnmiMessage[] = [],
    trafficMetrics: GnmiMessage[] = [],
    getPortKey: (port: T) => string,
): PortWithStatus<T>[] {
    const statusesByInterface = new Map<string, NmsPortStatuses>();
    const metricByInterface = (metrics: GnmiMessage[], component = false) => {
        const result = new Map<string, Map<string, GnmiMessage>>();
        metrics.forEach((metric) => {
            const key = normalizePortName(
                component ? metric.component : metric.interface,
            );
            if (!key) return;
            const byType = result.get(key) ?? new Map<string, GnmiMessage>();
            const previous = byType.get(metric.type);
            if (!previous || metric.timestamp >= previous.timestamp) {
                byType.set(metric.type, metric);
            }
            result.set(key, byType);
        });
        return result;
    };
    const statuses = metricByInterface(portStatuses);
    const power = metricByInterface(powerMetrics, true);
    const traffic = metricByInterface(trafficMetrics);

    return ports.map((port) => {
        const key = normalizePortName(getPortKey(port));
        let status = statusesByInterface.get(key);
        if (!status) {
            status = {
                adminStatus: statuses.get(key)?.get('admin-status')?.value,
                operationalStatus: statuses.get(key)?.get('oper-status')?.value,
                txPower: getMetricNumberValue(power.get(key)?.get('tx')),
                rxPower: getMetricNumberValue(power.get(key)?.get('rx')),
                inTraffic: getTrafficScalarValue(
                    traffic.get(key)?.get('in-octets'),
                ),
                outTraffic: getTrafficScalarValue(
                    traffic.get(key)?.get('out-octets'),
                ),
            };
            statusesByInterface.set(key, status);
        }
        return { ...port, status };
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
