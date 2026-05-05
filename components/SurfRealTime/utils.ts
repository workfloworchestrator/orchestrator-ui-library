import { useCallback, useEffect, useState } from 'react';

import { SubscriptionDetail } from '@orchestrator-ui/orchestrator-ui-components';

import { addInterfacePrefixToPorts } from '@/components/SurfNms/utils';
import {
    useLazyGetImsInternalPortByImsPortQuery,
    useLazyGetImsPortByImsPortQuery,
    useLazyGetImsServiceByImsServiceIdQuery,
} from '@/rtk';
import { NmsChassisPort, NmsPortStatuses, NmsServiceStatus } from '@/types';

import { ImsEndpoint, PortResult, UseSurfRealTimePortsProps } from './types';

export function useFetchAllPortsFromEndpoints() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<unknown>(null);

    const [triggerGetPort] = useLazyGetImsPortByImsPortQuery();
    const [triggerGetInternalPort] = useLazyGetImsInternalPortByImsPortQuery();
    const [triggerGetService] = useLazyGetImsServiceByImsServiceIdQuery();

    const getPort = useCallback(
        async (id: string) => await triggerGetPort(id).unwrap(),
        [triggerGetPort],
    );
    const getInternalPort = useCallback(
        async (id: string) => await triggerGetInternalPort(id).unwrap(),
        [triggerGetInternalPort],
    );
    const getService = useCallback(
        (id: string) => triggerGetService(id).unwrap(),
        [triggerGetService],
    );

    const fetchAllPortsFromEndpoints = useCallback(
        async (endpoints: ImsEndpoint[]): Promise<PortResult[]> => {
            setIsLoading(true);
            setError(null);

            try {
                const resolvePorts = async (
                    imsEndpoints: ImsEndpoint[],
                ): Promise<PortResult[]> => {
                    const results: PortResult[] = [];

                    for (const endpoint of imsEndpoints) {
                        if (endpoint.type === 'port') {
                            const res = await getPort(endpoint.id.toString());
                            results.push(res);
                        }
                        if (endpoint.type === 'internal_port') {
                            const res = await getInternalPort(
                                endpoint.id.toString(),
                            );
                            results.push(res);
                        }
                        if (endpoint.type === 'service') {
                            const service = await getService(
                                endpoint.id.toString(),
                            );
                            const nested = await resolvePorts(
                                service.endpoints ?? [],
                            );
                            results.push(...nested);
                        }
                    }
                    return results;
                };
                return await resolvePorts(endpoints);
            } catch (e) {
                setError(e);
                throw e;
            } finally {
                setIsLoading(false);
            }
        },
        [getPort, getInternalPort, getService],
    );

    return { fetchAllPortsFromEndpoints, isLoading, error };
}

export function getNodeDetailsFromSubscriptionDetail(
    subscriptionDetail: SubscriptionDetail | undefined,
) {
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
            imsCircuitId = productBlockInstance.productBlockInstanceValues.find(
                (imsObj) => imsObj.field === 'imsCircuitId',
            )?.value;
        if (node && imsCircuitId) break;
    }

    return { Node: node, ImsCircuitId: imsCircuitId };
}

const defaultStatus: NmsPortStatuses = {
    adminStatus: NmsServiceStatus.NOT_AVAILABLE,
    operationalStatus: NmsServiceStatus.NOT_AVAILABLE,
};

export const useSurfRealTimePorts = ({
    endpoints,
}: UseSurfRealTimePortsProps) => {
    const [ports, setPorts] = useState<string[]>([]);
    const { fetchAllPortsFromEndpoints, error } =
        useFetchAllPortsFromEndpoints();

    useEffect(() => {
        if (!endpoints || endpoints.length === 0) {
            setPorts([]);
            return;
        }
        fetchAllPortsFromEndpoints(endpoints)
            .then((results) => {
                const allPorts: NmsChassisPort[] = results
                    .filter((result): result is PortResult => result != null)
                    .map((result) => {
                        const endpoint = endpoints.find(
                            (portEndpoint) => portEndpoint.id === result.id,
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
                            maintenanceMode: null,
                            product: { type: null },
                        };
                    });
                const prefixedPorts = addInterfacePrefixToPorts(allPorts);
                setPorts(prefixedPorts);
            })
            .catch((err) => {
                console.error('Failed to fetch ports', err);
            });
        if (error) {
            console.error('Error fetching ports:', error);
        }
    }, [endpoints, error, fetchAllPortsFromEndpoints]);

    return ports;
};
