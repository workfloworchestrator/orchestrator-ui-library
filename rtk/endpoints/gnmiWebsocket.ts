import { debounce } from 'lodash';

import {
    getWebSocket,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    PATH_METRICS_PORT_STATUS,
    PATH_METRICS_TRAFFIC,
} from '@/constants-surf';
import { useGetSurfConfig } from '@/contexts';
import { NmsServiceStatus } from '@/types';

const PING_INTERVAL_MS = 30000;
const NO_PONG_RECEIVED_TIMEOUT_MS = 35000;

export type GnmiMetricMessage = {
    datetime: string;
    timestamp: number;
    interface: string;
    type: string;
    value: NmsServiceStatus;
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

export const useStreamTraffic = (
    interfaces: string[],
    portsAmount: number,
    chassisName: string,
) => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();
    const pathMetricType = PATH_METRICS_TRAFFIC;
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
                },
                { updateCachedData, cacheDataLoaded, cacheEntryRemoved },
            ) {
                if (!gnmiWebsocketUrl || gnmiWebsocketUrl === 'DISABLED') {
                    return;
                }
                let buffer: GnmiMetricMessage[] = [];
                const maxMessages = portsAmount * 2;
                await cacheDataLoaded;
                const interfaceParam = encodeURIComponent(interfaces.join(','));
                const wsUrl = `${gnmiWebsocketUrl}/${chassisName}/metrics/${pathMetricType}?interface=${interfaceParam}`;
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
