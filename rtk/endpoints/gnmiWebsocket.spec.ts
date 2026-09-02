import {
    getWebSocket,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { configureStore } from '@reduxjs/toolkit';

import { PATH_METRICS_PORT_STATUS } from '@/constants-surf';

import { gnmiWebsocketApi } from './gnmiWebsocket';

jest.mock('@orchestrator-ui/orchestrator-ui-components', () => ({
    ...jest.requireActual('@orchestrator-ui/orchestrator-ui-components'),
    getWebSocket: jest.fn(),
}));

const mockedGetWebSocket = jest.mocked(getWebSocket);

const waitForCacheLifecycle = () =>
    new Promise<void>((resolve) => setTimeout(resolve, 0));

const createStore = () =>
    configureStore({
        reducer: {
            [orchestratorApi.reducerPath]: orchestratorApi.reducer,
        },
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware({ serializableCheck: false }).concat(
                orchestratorApi.middleware,
            ),
    });

const getQueryArgs = (gnmiWebsocketUrl: string) => ({
    interfaces: ['xe-0/0/0', 'xe-0/0/1'],
    portsAmount: 2,
    chassisName: 'ams-core-1',
    gnmiWebsocketUrl,
    pathMetricType: PATH_METRICS_PORT_STATUS,
});

describe('gnmiWebsocketApi', () => {
    const stores: ReturnType<typeof createStore>[] = [];

    beforeEach(() => {
        mockedGetWebSocket.mockResolvedValue({
            readyState: WebSocket.CONNECTING,
            send: jest.fn(),
            close: jest.fn(),
        } as unknown as WebSocket);
    });

    afterEach(async () => {
        stores.forEach((store) => {
            store.dispatch(orchestratorApi.util.resetApiState());
        });
        stores.length = 0;
        await waitForCacheLifecycle();
    });

    const startQuery = async (gnmiWebsocketUrl: string) => {
        const store = createStore();
        stores.push(store);
        await store.dispatch(
            gnmiWebsocketApi.endpoints.streamMetrics.initiate(
                getQueryArgs(gnmiWebsocketUrl),
            ),
        );
        await waitForCacheLifecycle();
    };

    it.each(['', 'DISABLED'])(
        'does not open a WebSocket when the URL is %j',
        async (gnmiWebsocketUrl) => {
            await startQuery(gnmiWebsocketUrl);

            expect(mockedGetWebSocket).not.toHaveBeenCalled();
        },
    );

    it('opens the generated metrics WebSocket when enabled', async () => {
        await startQuery('wss://gnmi.example.test');

        expect(mockedGetWebSocket).toHaveBeenCalledTimes(1);
        expect(mockedGetWebSocket).toHaveBeenCalledWith(
            'wss://gnmi.example.test/nodes/ams-core-1/metrics/port-status?interface=xe-0%2F0%2F0%2Cxe-0%2F0%2F1',
        );
    });
});
