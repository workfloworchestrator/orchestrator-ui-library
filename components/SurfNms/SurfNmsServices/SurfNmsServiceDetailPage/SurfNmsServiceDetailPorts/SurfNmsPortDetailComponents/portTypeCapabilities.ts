import { NmsPortType } from '@/types';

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

export const PORT_TYPE_CAPABILITIES: Record<NmsPortType, PortTypeCapability> = {
    [NmsPortType.SERVICE_PORT]: {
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
    [NmsPortType.IRB]: {
        metrics: new Set<PortMetricKind>([PortMetricKind.STATUS]),
        fields: new Set<PortDetailField>(),
    },
};

export const supportsMetric = (
    portType: NmsPortType,
    kind: PortMetricKind,
): boolean => PORT_TYPE_CAPABILITIES[portType].metrics.has(kind);

export const anyPortSupports = (
    ports: { type: NmsPortType }[],
    kind: PortMetricKind,
): boolean => ports.some((port) => supportsMetric(port.type, kind));
