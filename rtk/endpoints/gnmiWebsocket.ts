import {
    getWebSocket,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_METRICS_PORT_STATUS } from '@/constants-surf';
import { useGetSurfConfig } from '@/contexts';
import { NmsServiceStatus } from '@/types';

export type GnmiPortStatusMessage = {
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

    return useStreamPortStatusQuery({
        interfaces,
        portsAmount,
        chassisName,
        gnmiWebsocketUrl,
    });
};

export const gnmiWebsocketApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        streamPortStatus: build.query<
            GnmiPortStatusMessage[],
            {
                interfaces: string[];
                portsAmount: number;
                chassisName: string;
                gnmiWebsocketUrl: string;
            }
        >({
            queryFn: () => ({ data: [] }),
            async onCacheEntryAdded(
                { interfaces, portsAmount, chassisName, gnmiWebsocketUrl },
                { updateCachedData, cacheDataLoaded, cacheEntryRemoved },
            ) {
                if (!gnmiWebsocketUrl || gnmiWebsocketUrl === 'DISABLED') {
                    return;
                }
                let buffer: GnmiPortStatusMessage[] = [];
                const maxMessages = portsAmount * 2;
                await cacheDataLoaded;
                const interfaceParam = encodeURIComponent(interfaces.join(','));
                const wsUrl = `${gnmiWebsocketUrl}/${chassisName}${PATH_METRICS_PORT_STATUS}?interface=${interfaceParam}`;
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

                socket.onmessage = (event) => {
                    try {
                        const message: GnmiPortStatusMessage = JSON.parse(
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
                clearInterval(interval);
                socket.close();
            },
        }),
    }),
});

export const { useStreamPortStatusQuery } = gnmiWebsocketApi;
