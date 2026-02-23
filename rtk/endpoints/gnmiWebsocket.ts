import { debounce } from 'lodash';

import {
    getWebSocket,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    PATH_METRICS_PHYSICAL_CHANNEL,
    PATH_METRICS_PORT_STATUS,
    PATH_METRICS_TRAFFIC,
} from '@/constants-surf';
import { useGetSurfConfig } from '@/contexts';
import { NmsServiceStatus } from '@/types';

const PING_INTERVAL_MS = 30000;
const NO_PONG_RECEIVED_TIMEOUT_MS = 35000;

const getTrafficWebsocketUrlBySubscriptionIds = (
    gnmiWebsocketUrl: string,
    subscriptionIds: string[],
) => {
    const trimmedBaseUrl = gnmiWebsocketUrl.replace(/\/+$/, '');
    const wsBaseUrl = trimmedBaseUrl.endsWith('/ws')
        ? trimmedBaseUrl
        : `${trimmedBaseUrl}/ws`;
    const subIdParam = subscriptionIds.map(encodeURIComponent).join(',');

    return `${wsBaseUrl}/traffic?subid=${subIdParam}`;
};

export type GnmiMetricMessage = {
    datetime: string;
    timestamp: number;
    interface: string;
    component?: string;
    type: string;
    value: NmsServiceStatus;
    rate?: string | number;
};

export const useStreamPortStatus = (
    interfaces: string[],
    portsAmount: number,
    chassisName: string,
) => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const pathMetricType = PATH_METRICS_PORT_STATUS;
    return useStreamMetricsQuery({
        interfaces,
        portsAmount,
        chassisName,
        gnmiWebsocketUrl,
        pathMetricType,
    });
};

export const useStreamTraffic = (subscriptionIds: string[]) => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const pathMetricType = PATH_METRICS_TRAFFIC;
    const filteredSubscriptionIds = subscriptionIds.filter(Boolean);

    return useStreamMetricsQuery({
        interfaces: [],
        portsAmount: Math.max(filteredSubscriptionIds.length, 1),
        chassisName: '',
        gnmiWebsocketUrl,
        pathMetricType,
        subscriptionIds: filteredSubscriptionIds,
    });
};

export const useStreamPhysicalChannel = (
    interfaces: string[],
    portsAmount: number,
    chassisName: string,
) => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const pathMetricType = PATH_METRICS_PHYSICAL_CHANNEL;
    return useStreamMetricsQuery({
        interfaces,
        portsAmount,
        chassisName,
        gnmiWebsocketUrl,
        pathMetricType,
    });
};

export const gnmiWebsocketApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        streamMetrics: build.query<
            GnmiMetricMessage[],
            {
                interfaces: string[];
                portsAmount: number;
                chassisName: string;
                gnmiWebsocketUrl: string;
                pathMetricType: string;
                subscriptionIds?: string[];
            }
        >({
            queryFn: () => ({ data: [] }),
            async onCacheEntryAdded(
                {
                    interfaces,
                    portsAmount,
                    chassisName,
                    gnmiWebsocketUrl,
                    pathMetricType,
                    subscriptionIds = [],
                },
                { updateCachedData, cacheDataLoaded, cacheEntryRemoved },
            ) {
                const useTrafficBySubscriptionIds =
                    pathMetricType === PATH_METRICS_TRAFFIC &&
                    subscriptionIds.length > 0;

                if (
                    !gnmiWebsocketUrl ||
                    gnmiWebsocketUrl === 'DISABLED' ||
                    (!useTrafficBySubscriptionIds &&
                        (!chassisName ||
                            interfaces.length === 0 ||
                            portsAmount <= 0))
                ) {
                    return;
                }
                let buffer: GnmiMetricMessage[] = [];
                const maxMessages = portsAmount * 2;
                await cacheDataLoaded;
                const wsUrl = useTrafficBySubscriptionIds
                    ? getTrafficWebsocketUrlBySubscriptionIds(
                          gnmiWebsocketUrl,
                          subscriptionIds,
                      )
                    : `${gnmiWebsocketUrl}/ws/nodes/${chassisName}/metrics/${pathMetricType}?interface=${encodeURIComponent(
                          interfaces.join(','),
                      )}`;
                const socket = await getWebSocket(wsUrl);

                const flushBufferToCache = () => {
                    if (buffer.length === 0) return;
                    updateCachedData((draft) => {
                        draft.push(...buffer);
                        if (draft.length > maxMessages) {
                            draft.splice(0, draft.length - maxMessages);
                        }
                    });
                    buffer = [];
                };

                const cleanUp = () => {
                    clearInterval(interval);
                    clearInterval(pingInterval);
                };

                const sendPing = () => {
                    if (socket.readyState === WebSocket.OPEN) {
                        socket.send('__ping__');
                    }
                };

                const pingInterval = setInterval(() => {
                    sendPing();
                }, PING_INTERVAL_MS);

                socket.onopen = () => {
                    sendPing();
                };

                const getDebounce = (delay: number) => {
                    return debounce(() => {
                        socket.close();
                        // note: websocket.close doesn't trigger the onClose handler when closing
                        // internet connection so we call the cleanup event from here to be sure it's called
                        cleanUp();
                    }, delay);
                };

                const debounceClosingConnection = getDebounce(
                    NO_PONG_RECEIVED_TIMEOUT_MS,
                );

                socket.onmessage = (event) => {
                    try {
                        if (event.data === '__pong__') {
                            debounceClosingConnection();
                            return; // Ignore pong messages
                        }

                        const message: GnmiMetricMessage = JSON.parse(
                            event.data,
                        );
                        buffer.push(message);
                        if (buffer.length >= portsAmount) {
                            flushBufferToCache();
                        }
                    } catch (e) {
                        console.error(
                            'Invalid GNMI port status message:',
                            event.data,
                            e,
                        );
                    }
                };

                socket.onerror = (event) => {
                    console.error('GNMI WebSocket error:', event);
                };

                socket.onclose = () => {
                    console.error('GNMI WebSocket closed');
                };

                // Every 5 seconds, flush buffer to the query cache
                const interval = setInterval(() => {
                    flushBufferToCache();
                }, 5000);

                // Cleanup when subscription/cache entry is removed
                await cacheEntryRemoved;
                cleanUp();
                socket.close();
            },
        }),
    }),
});

export const { useStreamMetricsQuery } = gnmiWebsocketApi;
