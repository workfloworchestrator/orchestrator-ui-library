import { mergePortsWithStatus } from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/utils';
import { PATH_METRICS_TRAFFIC } from '@/constants-surf';
import { useGetSurfConfig } from '@/contexts';
import {
    useStreamMetricsQuery,
    useStreamPhysicalChannel,
    useStreamPortStatus,
} from '@/rtk/endpoints/gnmiWebsocket';

import type {
    NmsPortDetail,
    NmsPortDetailWithStatus,
} from './SurfNmsPortDetailTabs';
import { PortMetricKind, supportsMetric } from './portTypeCapabilities';

export type PortDetailMetricsLoading = {
    status: boolean;
    power: boolean;
    traffic: boolean;
};

export type UsePortDetailMetricsResult = {
    portsWithStatuses: NmsPortDetailWithStatus[];
    loading: PortDetailMetricsLoading;
};

export const usePortDetailMetrics = (
    ports: NmsPortDetail[],
): UsePortDetailMetricsResult => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();

    const nodeName = ports.find((port) => port.node)?.node ?? '';

    const interfacesSupporting = (
        kind: Parameters<typeof supportsMetric>[1],
    ): string[] =>
        ports
            .filter((port) => supportsMetric(port.type, kind))
            .map((port) => port.physicalPort)
            .filter((physicalPort) => !!physicalPort);

    const statusInterfaces = interfacesSupporting(PortMetricKind.STATUS);
    const powerInterfaces = interfacesSupporting(PortMetricKind.POWER);
    const trafficInterfaces = interfacesSupporting(PortMetricKind.TRAFFIC);

    const { data: portStatuses = [], isFetching: statusesFetching } =
        useStreamPortStatus(
            statusInterfaces,
            statusInterfaces.length,
            nodeName,
        );

    const { data: powerMetrics = [], isFetching: powerFetching } =
        useStreamPhysicalChannel(
            powerInterfaces,
            powerInterfaces.length,
            nodeName,
        );

    const { data: trafficMetrics = [], isFetching: trafficFetching } =
        useStreamMetricsQuery({
            interfaces: trafficInterfaces,
            portsAmount: trafficInterfaces.length,
            chassisName: nodeName,
            gnmiWebsocketUrl,
            pathMetricType: PATH_METRICS_TRAFFIC,
        });

    const portsWithStatuses = mergePortsWithStatus(
        ports,
        portStatuses,
        powerMetrics,
        trafficMetrics,
        (port: NmsPortDetail) => port.physicalPort,
    );

    return {
        portsWithStatuses,
        loading: {
            status: statusesFetching,
            power: powerFetching,
            traffic: trafficFetching,
        },
    };
};
