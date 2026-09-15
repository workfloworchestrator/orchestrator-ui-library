import { NmsPortDetailType } from '@/types';

import type { NmsPhysicalPortDetailType } from '../types';

export enum PortMetricKind {
    STATUS = 'STATUS',
    POWER = 'POWER',
    TRAFFIC = 'TRAFFIC',
}

export type PortDetailField = 'interface' | 'connector' | 'fiberType' | 'patch';

type PortTypeCapability = {
    metrics: ReadonlySet<PortMetricKind>;
    fields: ReadonlySet<PortDetailField>;
};

export const PORT_TYPE_CAPABILITIES: Record<
    NmsPhysicalPortDetailType,
    PortTypeCapability
> = {
    [NmsPortDetailType.SERVICE_PORT]: {
        metrics: new Set<PortMetricKind>([
            PortMetricKind.STATUS,
            PortMetricKind.POWER,
            PortMetricKind.TRAFFIC,
        ]),
        fields: new Set<PortDetailField>([
            'interface',
            'connector',
            'fiberType',
            'patch',
        ]),
    },
    [NmsPortDetailType.IRB_PORT]: {
        metrics: new Set<PortMetricKind>([PortMetricKind.STATUS]),
        fields: new Set<PortDetailField>(),
    },
};

export const supportsMetric = (
    portType: NmsPhysicalPortDetailType,
    kind: PortMetricKind,
): boolean => PORT_TYPE_CAPABILITIES[portType].metrics.has(kind);

export const anyPortSupports = (
    ports: { type: NmsPhysicalPortDetailType }[],
    kind: PortMetricKind,
): boolean => ports.some((port) => supportsMetric(port.type, kind));
