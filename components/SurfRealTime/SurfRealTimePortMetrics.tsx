import React, { FC, useEffect, useState } from 'react';

import { EuiFlexGroup } from '@elastic/eui';

import {
    SurfNmsPowerBadgeGroup,
    SurfNmsStatusBadgeGroup,
    SurfNmsTrafficBadgeGroup,
} from '@/components';
import { mergePortsWithStatus } from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/utils';
import { useGnmiWebsocketEnabled } from '@/contexts';
import {
    useStreamPhysicalChannel,
    useStreamPortStatus,
    useStreamTraffic,
    useStreamTrafficByInterface,
} from '@/rtk/endpoints/gnmiWebsocket';

interface SurfRealTimePortMetricsProps {
    subscriptionId: string;
    physicalPort?: string;
    nodeId?: string;
    isSinglePort?: boolean;
    isPortInfoLoading?: boolean;
    size?: 'xs' | 's' | 'm' | 'relative' | undefined;
}

/**
 * Renders the same six realtime badges as the chassis ports list (admin/oper
 * status, Tx/Rx power, in/out traffic). Status and power are streamed per
 * physical port, while traffic stays aggregated per subscription so multi-port
 * services keep showing their combined throughput.
 */
const SurfRealTimePortMetricsContent: FC<SurfRealTimePortMetricsProps> = ({
    subscriptionId,
    physicalPort,
    nodeId,
    isSinglePort = false,
    isPortInfoLoading = false,
    size = 'xs',
}) => {
    const showPortMetrics = !!physicalPort && !!nodeId;

    const { data: portStatuses = [], isFetching: statusesFetching } =
        useStreamPortStatus(
            physicalPort ? [physicalPort] : [],
            1,
            nodeId ?? '',
        );
    const { data: powerMetrics = [], isFetching: powerFetching } =
        useStreamPhysicalChannel(
            physicalPort ? [physicalPort] : [],
            1,
            nodeId ?? '',
        );

    const {
        data: interfaceTrafficMetrics = [],
        isFetching: interfaceTrafficFetching,
    } = useStreamTrafficByInterface(
        isSinglePort && physicalPort ? [physicalPort] : [],
        1,
        nodeId ?? '',
    );

    const {
        data: aggregatedTrafficMetrics = [],
        isFetching: aggregatedTrafficFetching,
    } = useStreamTraffic([subscriptionId], isSinglePort || isPortInfoLoading);

    const [portWithStatus] = mergePortsWithStatus(
        [{ physicalPort: physicalPort ?? '' }],
        portStatuses,
        powerMetrics,
        isSinglePort ? interfaceTrafficMetrics : [],
        (port) => port.physicalPort,
    );
    const status = portWithStatus?.status;

    const [speedIn, setSpeedIn] = useState(0);
    const [speedOut, setSpeedOut] = useState(0);

    useEffect(() => {
        if (aggregatedTrafficMetrics.length === 0) return;

        let totalIn = 0;
        let totalOut = 0;
        for (const message of aggregatedTrafficMetrics) {
            if (message.type.includes('in-octets')) {
                totalIn += Number(message.rate) || 0;
            }
            if (message.type.includes('out-octets')) {
                totalOut += Number(message.rate) || 0;
            }
        }
        if (totalIn !== 0) setSpeedIn(totalIn);
        if (totalOut !== 0) setSpeedOut(totalOut);
    }, [aggregatedTrafficMetrics]);

    const inTraffic = isSinglePort ? (status?.inTraffic ?? 0) : speedIn;
    const outTraffic = isSinglePort ? (status?.outTraffic ?? 0) : speedOut;
    const trafficLoading = isSinglePort
        ? interfaceTrafficFetching
        : aggregatedTrafficFetching || isPortInfoLoading;

    return (
        <EuiFlexGroup
            gutterSize="xs"
            responsive={false}
            css={{ flexGrow: 0, alignItems: 'center' }}
        >
            {showPortMetrics && (
                <>
                    <SurfNmsStatusBadgeGroup
                        adminStatus={status?.adminStatus}
                        operationalStatus={status?.operationalStatus}
                        statusesLoading={statusesFetching}
                        size={size}
                    />
                    <SurfNmsPowerBadgeGroup
                        txPower={status?.txPower}
                        rxPower={status?.rxPower}
                        powerLoading={powerFetching}
                        size={size}
                    />
                </>
            )}
            <SurfNmsTrafficBadgeGroup
                inTraffic={inTraffic}
                outTraffic={outTraffic}
                trafficLoading={trafficLoading}
                size={size}
            />
        </EuiFlexGroup>
    );
};

export const SurfRealTimePortMetrics: FC<SurfRealTimePortMetricsProps> = (
    props,
) => {
    const gnmiWebsocketEnabled = useGnmiWebsocketEnabled();

    return gnmiWebsocketEnabled ? (
        <SurfRealTimePortMetricsContent {...props} />
    ) : null;
};
