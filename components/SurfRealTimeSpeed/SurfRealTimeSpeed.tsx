import React, { useEffect, useState } from 'react';

import { EuiText } from '@elastic/eui';
import {
    SubscriptionDetail,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getInterfaces } from '@/components/SurfNms/utils';
import {
    useGetImsServiceByImsServiceIdQuery,
    useLazyGetImsInternalPortByImsPortQuery,
    useLazyGetImsPortByImsPortQuery,
    useLazyGetImsServiceByImsServiceIdQuery,
} from '@/rtk/endpoints/';
import { useStreamTraffic } from '@/rtk/endpoints/gnmiWebsocket';
import { NmsChassisPort, NmsPortStatuses, NmsServiceStatus } from '@/types';

import { getSurfRealTimeSpeedStyles } from './styles';

function formatRateFromWs(rateOctetsPerSec: number): string {
    if (!rateOctetsPerSec || rateOctetsPerSec <= 0) return '0 kbit/s';

    const bitsPerSec = rateOctetsPerSec * 8;
    const decimals = 2;
    const G_BIT = Math.pow(10, 9);
    const M_BIT = Math.pow(10, 6);
    const K_BIT = Math.pow(10, 3);

    if (bitsPerSec >= G_BIT) {
        return (bitsPerSec / G_BIT).toFixed(decimals) + ' Gbit/s';
    } else if (bitsPerSec >= M_BIT) {
        return (bitsPerSec / M_BIT).toFixed(decimals) + ' Mbit/s';
    } else {
        return (bitsPerSec / K_BIT).toFixed(decimals) + ' kbit/s';
    }
}

interface SurfRealTimeSpeedProps {
    shouldShowPortTab?: '' | undefined | boolean;
    subscriptionDetail?: SubscriptionDetail;
}

type ImsEndpoint = {
    id: number | string;
    type?: string;
    speed?: string;
    iface_type?: string;
    port?: string;
    endpoints?: ImsEndpoint[]; // nested
};

type PortResult = {
    id: number | string;
    port: string;
    iface_type: string;
};

type ImsServiceData = {
    data?: {
        endpoints?: ImsEndpoint[];
    };
};

type GnmiTrafficMessage = {
    datetime: string;
    timestamp: number;
    interface: string;
    type: string;
    value: NmsServiceStatus;
    rate: string;
};

async function fetchAllPortsFromEndpoints(
    endpoints: ImsEndpoint[],
    getPort: ReturnType<typeof useLazyGetImsPortByImsPortQuery>[0],
    getImsInternalPortDetail: ReturnType<
        typeof useLazyGetImsInternalPortByImsPortQuery
    >[0],
    getImsServiceById: ReturnType<
        typeof useLazyGetImsServiceByImsServiceIdQuery
    >[0],
): Promise<PortResult[]> {
    const portResults: PortResult[] = [];

    for (const ep of endpoints) {
        if (ep.type === 'port') {
            const portResult = await getPort(ep.id.toString());
            portResults.push(portResult?.data as PortResult);
        } else if (ep.type === 'internal_port') {
            const portResult = await getImsInternalPortDetail(ep.id.toString());
            portResults.push(portResult?.data as PortResult);
        } else if (ep.type === 'service') {
            const service: ImsServiceData = await getImsServiceById(
                ep.id.toString(),
            );
            const nested = await fetchAllPortsFromEndpoints(
                service.data?.endpoints ?? [],
                getPort,
                getImsInternalPortDetail,
                getImsServiceById,
            );
            portResults.push(...nested);
        }
    }

    return portResults;
}

export const SurfRealTimeSpeed = ({
    shouldShowPortTab,
    subscriptionDetail,
}: SurfRealTimeSpeedProps) => {
    const { containerStyle } = useWithOrchestratorTheme(
        getSurfRealTimeSpeedStyles,
    );
    const [speedIn, setSpeedIn] = useState('0.00');
    const [speedOut, setSpeedOut] = useState('0.00');
    const [ports, setPorts] = useState<string[]>([]);
    const [getPort] = useLazyGetImsPortByImsPortQuery();
    const [getImsInternalPortDetail] =
        useLazyGetImsInternalPortByImsPortQuery();

    const nodeDetails = getNode(subscriptionDetail!);
    const imsId = nodeDetails?.ImsCircuitId?.toString() || '';
    const nodeId = nodeDetails?.Node?.toString() || '';
    const imsServiceData: ImsServiceData =
        useGetImsServiceByImsServiceIdQuery(imsId);
    const [getImsServiceById] = useLazyGetImsServiceByImsServiceIdQuery();

    const { data: metricStatuses = [] } = useStreamTraffic(
        ports,
        ports.length,
        nodeId,
    );

    // Fetch all ports once we know endpoints
    useEffect(() => {
        const endpoints = imsServiceData?.data?.endpoints;
        if (!endpoints || endpoints.length === 0) return;

        fetchAllPortsFromEndpoints(
            endpoints,
            getPort,
            getImsInternalPortDetail,
            getImsServiceById,
        )
            .then((results) => {
                const defaultStatus: NmsPortStatuses = {
                    adminStatus: NmsServiceStatus.NOT_AVAILABLE,
                    operationalStatus: NmsServiceStatus.NOT_AVAILABLE,
                };

                const allPorts: NmsChassisPort[] = results
                    .filter((result): result is PortResult => result != null)
                    .map((result) => {
                        const endpoint = endpoints.find(
                            (endpoint) => endpoint.id === result.id,
                        );
                        return {
                            portId: Number(result.id),
                            name: result.port,
                            speed: endpoint?.speed ?? result.iface_type,
                            subscriptionId: null,
                            status: defaultStatus,
                            patch: null,
                            description: null,
                            circuitId: null,
                            subscription: null,
                        } satisfies NmsChassisPort;
                    });

                setPorts((ports) => [...ports, getInterfaces(allPorts)].flat());
            })
            .catch((err) => console.error('Failed to fetch ports', err));
    }, [
        imsServiceData?.data?.endpoints,
        getPort,
        getImsInternalPortDetail,
        getImsServiceById,
    ]);

    // Whenever portStatuses updates, recalc speeds
    useEffect(() => {
        if (metricStatuses.length === 0) return;

        // Aggregate values per type
        let totalIn = 0;
        let totalOut = 0;

        for (const msg of metricStatuses) {
            const trafficMsg = msg as GnmiTrafficMessage;
            if (trafficMsg.type.includes('in-octets')) {
                totalIn += Number(trafficMsg.rate) || 0;
            }

            if (trafficMsg.type.includes('out-octets')) {
                totalOut += Number(trafficMsg.rate) || 0;
            }
        }
        if (totalIn !== 0) setSpeedIn(formatRateFromWs(totalIn));

        if (totalOut !== 0) setSpeedOut(formatRateFromWs(totalOut));
    }, [metricStatuses]);

    function isSPOrAGGSP(subscriptionDetail?: SubscriptionDetail) {
        if (!subscriptionDetail) return false;

        const tag = subscriptionDetail?.product?.tag;
        return tag === 'SP' || tag === 'AGGSP';
    }

    function getNode(subscriptionDetail: SubscriptionDetail | undefined) {
        let node;
        let imsCircuitId;

        // Does a call to IMS to get the correct information
        for (const productBlockInstance of subscriptionDetail?.productBlockInstances ||
            []) {
            if (node === undefined)
                node =
                    productBlockInstance.productBlockInstanceValues.find(
                        (imsObj) => imsObj.field === 'name',
                    )?.value == 'Node'
                        ? productBlockInstance.productBlockInstanceValues
                              .find((imsObj) => imsObj.field === 'title')
                              ?.value?.toString()
                              .split(' ')[1]
                        : node;
            if (imsCircuitId === undefined)
                imsCircuitId =
                    productBlockInstance.productBlockInstanceValues.find(
                        (imsObj) => imsObj.field === 'imsCircuitId',
                    )?.value;
            if (node && imsCircuitId) break;
        }

        return { Node: node, ImsCircuitId: imsCircuitId };
    }

    if (
        shouldShowPortTab ||
        !isSPOrAGGSP(subscriptionDetail) ||
        !nodeDetails.Node ||
        !nodeDetails.ImsCircuitId
    ) {
        return <></>;
    }

    return (
        <div css={containerStyle}>
            <EuiText size="s">
                <strong>REAL TIME IN</strong> {speedIn}
            </EuiText>
            <EuiText size="s">
                <strong>REAL TIME OUT</strong> {speedOut}
            </EuiText>
        </div>
    );
};
