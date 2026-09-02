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
import { useGetSurfConfig, useGnmiWebsocketEnabled } from '@/contexts';
import { NmsServiceStatus } from '@/types';
import { isGnmiWebsocketEnabled } from '@/utils';

const PING_INTERVAL_MS = 30000;
const NO_PONG_RECEIVED_TIMEOUT_MS = 35000;

const getTrafficWebsocketUrlBySubscriptionIds = (
    gnmiWebsocketUrl: string,
    subscriptionIds: string[],
) => {
    const trimmedBaseUrl = gnmiWebsocketUrl.replace(/\/+$/, '');
    const subIdParam = subscriptionIds.map(encodeURIComponent).join(',');

    return `${trimmedBaseUrl}/traffic?subid=${subIdParam}`;
};

export type GnmiMessage = {
    datetime: string;
    timestamp: number;
    interface: string;
    component?: string;
    type: string;
    value: NmsServiceStatus | undefined;
    rate?: string | number;
};

export type GnmiTrafficMessage = Omit<GnmiMessage, 'value'> & {
    value: number;
};

export const useStreamPortStatus = (
    interfaces: string[],
    portsAmount: number,
    chassisName: string,
) => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const gnmiWebsocketEnabled = useGnmiWebsocketEnabled();
    const pathMetricType = PATH_METRICS_PORT_STATUS;
    return useStreamMetricsQuery(
        {
            interfaces,
            portsAmount,
            chassisName,
            gnmiWebsocketUrl,
            pathMetricType,
        },
        { skip: !gnmiWebsocketEnabled },
    );
};

export const useStreamTraffic = (subscriptionIds: string[], skip = false) => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const gnmiWebsocketEnabled = useGnmiWebsocketEnabled();
    const pathMetricType = PATH_METRICS_TRAFFIC;
    const filteredSubscriptionIds = subscriptionIds.filter(Boolean);

    return useStreamMetricsQuery(
        {
            interfaces: [],
            portsAmount: Math.max(filteredSubscriptionIds.length, 1),
            chassisName: '',
            gnmiWebsocketUrl,
            pathMetricType,
            subscriptionIds: filteredSubscriptionIds,
        },
        { skip: skip || !gnmiWebsocketEnabled },
    );
};

export const useStreamPhysicalChannel = (
    interfaces: string[],
    portsAmount: number,
    chassisName: string,
) => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const gnmiWebsocketEnabled = useGnmiWebsocketEnabled();
    const pathMetricType = PATH_METRICS_PHYSICAL_CHANNEL;
    return useStreamMetricsQuery(
        {
            interfaces,
            portsAmount,
            chassisName,
            gnmiWebsocketUrl,
            pathMetricType,
        },
        { skip: !gnmiWebsocketEnabled },
    );
};

export const useStreamTrafficByInterface = (
    interfaces: string[],
    portsAmount: number,
    chassisName: string,
) => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const gnmiWebsocketEnabled = useGnmiWebsocketEnabled();
    const pathMetricType = PATH_METRICS_TRAFFIC;
    return useStreamMetricsQuery(
        {
            interfaces,
            portsAmount,
            chassisName,
            gnmiWebsocketUrl,
            pathMetricType,
        },
        { skip: !gnmiWebsocketEnabled },
    );
};

export const gnmiWebsocketApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        streamMetrics: build.query<
            GnmiMessage[],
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
                    !isGnmiWebsocketEnabled(gnmiWebsocketUrl) ||
                    (!useTrafficBySubscriptionIds &&
                        (!chassisName ||
                            interfaces.length === 0 ||
                            portsAmount <= 0))
                ) {
                    return;
                }
                let buffer: GnmiMessage[] = [];
                await cacheDataLoaded;
                const wsUrl = useTrafficBySubscriptionIds
                    ? getTrafficWebsocketUrlBySubscriptionIds(
                          gnmiWebsocketUrl,
                          subscriptionIds,
                      )
                    : `${gnmiWebsocketUrl}/nodes/${chassisName}/metrics/${pathMetricType}?interface=${encodeURIComponent(
                          interfaces.join(','),
                      )}`;
                const socket = await getWebSocket(wsUrl);

                const flushBufferToCache = () => {
                    if (buffer.length === 0) return;

                    updateCachedData((draft) => {
                        draft.push(...buffer);

                        // Keep only the newest message per interface+type (traffic/port-status)
                        const seen = new Set<string>();
                        const filtered: GnmiMessage[] = [];

                        for (let i = draft.length - 1; i >= 0; i--) {
                            const message = draft[i];
                            const groupKey = message.component
                                ? `${message.component}:${message.type}`
                                : `${message.interface}:${message.type}`;

                            if (!seen.has(groupKey)) {
                                filtered.push(message);
                                seen.add(groupKey);
                            }
                        }

                        filtered.reverse();
                        draft.splice(0, draft.length, ...filtered);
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
                        if (buffer.length >= portsAmount) {
                            flushBufferToCache();
                        }

                        const message: GnmiMessage = JSON.parse(event.data);
                        // Traffic messages sometimes contain null value which should be ignored
                        if (
                            pathMetricType === PATH_METRICS_TRAFFIC &&
                            typeof message.rate !== 'number'
                        ) {
                            return;
                        } else {
                            buffer.push(message);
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

                // Every 3 seconds, flush buffer to the query cache
                const interval = setInterval(() => {
                    flushBufferToCache();
                }, 3000);

                // Cleanup when subscription/cache entry is removed
                await cacheEntryRemoved;
                cleanUp();
                socket.close();
            },
        }),
    }),
});

export const { useStreamMetricsQuery } = gnmiWebsocketApi;
