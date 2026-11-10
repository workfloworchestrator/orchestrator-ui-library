import React, { PropsWithChildren } from 'react';
import { Provider } from 'react-redux';

import { merge } from 'lodash';
import { NextIntlClientProvider } from 'next-intl';
import { ReadableStream } from 'node:stream/web';
import { TextDecoder, TextEncoder } from 'node:util';
import { MessagePort } from 'node:worker_threads';

import { EuiProvider } from '@elastic/eui';
import {
    orchestratorApi,
    wfoThemeModifications,
} from '@orchestrator-ui/orchestrator-ui-components';
import libraryMessages from '@orchestrator-ui/orchestrator-ui-components/src/messages/en-GB.json';
import { configureStore } from '@reduxjs/toolkit';
import '@testing-library/jest-dom';
import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';

import appMessages from '@/translations/en-GB.json';
import { NmsChassisPort, NmsChassisPortRowKind } from '@/types';

import { SurfNmsChassisDetailPorts } from './SurfNmsChassisDetailPorts';

Object.assign(global, {
    TextDecoder,
    TextEncoder,
    ReadableStream,
    MessagePort,
});
const { Headers, Response } = jest.requireActual('undici');

const mockRouter: {
    isReady: boolean;
    query: Record<string, string>;
    locale: string;
} = { isReady: false, query: {}, locale: 'en-GB' };
jest.mock('next/router', () => ({
    useRouter: () => mockRouter,
}));

// Records which interfaces Rx/Tx power is requested for
const mockPowerStreamInterfaces: string[][] = [];
jest.mock('../../../rtk/endpoints/gnmiWebsocket', () => {
    const actual = jest.requireActual<
        typeof import('@/rtk/endpoints/gnmiWebsocket')
    >('../../../rtk/endpoints/gnmiWebsocket');
    return {
        ...actual,
        useStreamPhysicalChannel: (
            ...args: Parameters<typeof actual.useStreamPhysicalChannel>
        ) => {
            mockPowerStreamInterfaces.push(args[0]);
            return actual.useStreamPhysicalChannel(...args);
        },
    };
});
jest.mock('next-auth/react', () => ({ getSession: async () => null }));

const messages = merge({}, libraryMessages, appMessages);
messages.wfoComponents = {
    ...messages.wfoComponents,
    ...messages.wfoComponents.wfoGroupedTable,
};

const servicePort: NmsChassisPort = {
    rowId: 'port-1:84340:PORT:123',
    rowKind: NmsChassisPortRowKind.PORT,
    parentRowId: null,
    subscriptionId: '5313c650-0000-4000-8000-000000000001',
    status: {},
    speed: '10GBASE-LR',
    portId: 123,
    patch: null,
    name: '1/2/8',
    description: 'Service port',
    circuitId: 123,
    maintenanceMode: false,
    product: { type: null },
};

const aggregate: NmsChassisPort = {
    ...servicePort,
    rowId: 'core-1:84340:AGGREGATE:253927',
    rowKind: NmsChassisPortRowKind.AGGREGATE,
    subscriptionId: 'fed843ef-0000-4000-8000-000000000002',
    name: 'AE20',
    description: 'Corelink',
};

const member: NmsChassisPort = {
    ...aggregate,
    rowId: 'core-1:84340:CORELINK_MEMBER:456',
    rowKind: NmsChassisPortRowKind.CORELINK_MEMBER,
    parentRowId: aggregate.rowId,
    name: '1/2/9',
    description: 'Connected to Corelink',
};

const renderPorts = (ports: NmsChassisPort[]) => {
    const store = configureStore({
        reducer: {
            [orchestratorApi.reducerPath]: orchestratorApi.reducer,
            orchestratorConfig: () => ({
                graphqlEndpointCore: 'https://nms.example/graphql',
                authActive: false,
            }),
        },
        middleware: (defaults) => defaults().concat(orchestratorApi.middleware),
    });
    const wrapper = ({ children }: PropsWithChildren) => (
        <Provider store={store}>
            <NextIntlClientProvider
                locale="en-GB"
                timeZone="Europe/Amsterdam"
                messages={messages}
            >
                <EuiProvider modify={wfoThemeModifications}>
                    {children}
                </EuiProvider>
            </NextIntlClientProvider>
        </Provider>
    );

    return {
        ...render(
            <SurfNmsChassisDetailPorts
                ports={ports}
                alarms={[]}
                isFetching={false}
            />,
            { wrapper },
        ),
        store,
    };
};

describe('chassis port expansion', () => {
    beforeEach(() => {
        global.Headers = Headers;
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('omits the arrow when a service port has no underlying data', async () => {
        let respond!: (response: Response) => void;
        const response = new Promise<Response>((resolve) => {
            respond = resolve;
        });
        global.fetch = jest.fn().mockReturnValue(response);

        const { store, unmount } = renderPorts([servicePort]);

        expect(
            screen.queryByRole('button', { name: 'Expand' }),
        ).not.toBeInTheDocument();
        await act(async () => {
            respond(
                new Response(JSON.stringify({ data: { portVlans: [] } }), {
                    headers: { 'Content-Type': 'application/json' },
                }),
            );
        });
        expect(screen.getByText('1/2/8')).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Expand' }),
        ).not.toBeInTheDocument();
        expect(screen.getAllByRole('table')).toHaveLength(1);
        unmount();
        store.dispatch(orchestratorApi.util.resetApiState());
    });

    it('allows a service port with data to show its underlying service', async () => {
        global.fetch = jest.fn().mockResolvedValue(
            new Response(
                JSON.stringify({
                    data: {
                        portVlans: [
                            {
                                subscriptionId: 'service-1',
                                description: 'SURFinternet',
                                vlans: ['100'],
                            },
                        ],
                    },
                }),
                { headers: { 'Content-Type': 'application/json' } },
            ),
        );

        const { store, unmount } = renderPorts([servicePort]);
        fireEvent.click(await screen.findByRole('button', { name: 'Expand' }));

        expect(
            await screen.findByRole('link', { name: 'SURFinternet' }),
        ).toHaveAttribute('href', '/nms/services/service-1');
        expect(screen.getByText('100')).toBeInTheDocument();
        unmount();
        store.dispatch(orchestratorApi.util.resetApiState());
    });

    it('shows a failed service request and can retry to display the service', async () => {
        global.fetch = jest.fn().mockResolvedValue(
            new Response(
                JSON.stringify({
                    errors: [{ message: 'Service unavailable' }],
                }),
                {
                    status: 503,
                    headers: { 'Content-Type': 'application/json' },
                },
            ),
        );
        const { store, unmount } = renderPorts([servicePort]);

        expect(
            await screen.findByText('Could not load services for port 1/2/8.'),
        ).toBeInTheDocument();
        expect(screen.getByText('1/2/8')).toBeInTheDocument();

        global.fetch = jest.fn().mockResolvedValue(
            new Response(
                JSON.stringify({
                    data: {
                        portVlans: [
                            {
                                subscriptionId: 'service-1',
                                description: 'SURFinternet',
                                vlans: ['100'],
                            },
                        ],
                    },
                }),
                { headers: { 'Content-Type': 'application/json' } },
            ),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        fireEvent.click(await screen.findByRole('button', { name: 'Expand' }));

        expect(
            await screen.findByRole('link', { name: 'SURFinternet' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('Could not load services for port 1/2/8.'),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Retry' }),
        ).not.toBeInTheDocument();
        unmount();
        store.dispatch(orchestratorApi.util.resetApiState());
    });

    it('keeps an empty IRB unexpandable after a successful retry', async () => {
        global.fetch = jest.fn().mockResolvedValue(
            new Response(
                JSON.stringify({
                    errors: [{ message: 'Service unavailable' }],
                }),
                {
                    status: 503,
                    headers: { 'Content-Type': 'application/json' },
                },
            ),
        );
        const { store, unmount } = renderPorts([
            { ...servicePort, name: 'IRB' },
        ]);
        expect(
            await screen.findByText('Could not load services for port IRB.'),
        ).toBeInTheDocument();

        let respond!: (response: Response) => void;
        global.fetch = jest.fn().mockReturnValue(
            new Promise<Response>((resolve) => {
                respond = resolve;
            }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Loading port services...',
        );

        await act(async () => {
            respond(
                new Response(JSON.stringify({ data: { portVlans: [] } }), {
                    headers: { 'Content-Type': 'application/json' },
                }),
            );
        });

        await waitFor(() =>
            expect(
                screen.queryByText('Could not load services for port IRB.'),
            ).not.toBeInTheDocument(),
        );
        await waitFor(() =>
            expect(
                screen.queryByText('Loading port services...'),
            ).not.toBeInTheDocument(),
        );
        expect(
            screen.queryByRole('button', { name: 'Expand' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Retry' }),
        ).not.toBeInTheDocument();
        expect(screen.getAllByRole('table')).toHaveLength(1);
        unmount();
        store.dispatch(orchestratorApi.util.resetApiState());
    });

    it('keeps the physical member as a row while its AE is collapsed and expanded', () => {
        const { store, unmount } = renderPorts([aggregate, member]);

        const physicalRow = screen.getByText('1/2/9').closest('tr')!;
        expect(
            within(physicalRow).queryByRole('button', { name: 'Expand' }),
        ).not.toBeInTheDocument();
        expect(screen.getAllByText('1/2/9')).toHaveLength(1);

        fireEvent.click(screen.getByRole('button', { name: 'Expand' }));

        expect(screen.getAllByText('1/2/9')).toHaveLength(2);
        fireEvent.click(screen.getByRole('button', { name: 'Collapse' }));
        expect(screen.getAllByText('1/2/9')).toHaveLength(1);
        unmount();
        store.dispatch(orchestratorApi.util.resetApiState());
    });

    it('omits the arrow when an AE has no physical members', () => {
        const { store, unmount } = renderPorts([aggregate]);

        expect(screen.getByText('AE20')).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Expand' }),
        ).not.toBeInTheDocument();
        unmount();
        store.dispatch(orchestratorApi.util.resetApiState());
    });

    it('removes the expanded table and arrow when an AE loses its members', () => {
        const { store, unmount, rerender } = renderPorts([aggregate, member]);
        fireEvent.click(screen.getByRole('button', { name: 'Expand' }));
        expect(screen.getAllByRole('table')).toHaveLength(2);

        rerender(
            <SurfNmsChassisDetailPorts
                ports={[aggregate]}
                alarms={[]}
                isFetching={false}
            />,
        );

        expect(
            screen.queryByRole('button', { name: 'Collapse' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Expand' }),
        ).not.toBeInTheDocument();
        expect(screen.getAllByRole('table')).toHaveLength(1);
        unmount();
        store.dispatch(orchestratorApi.util.resetApiState());
    });
});

describe('chassis port Rx/Tx streaming', () => {
    beforeEach(() => {
        global.Headers = Headers;
        global.fetch = jest.fn().mockReturnValue(new Promise(() => {}));
        mockRouter.isReady = true;
        mockRouter.query = { chassisNameQuery: 'bd014a-jnx-01' };
        mockPowerStreamInterfaces.length = 0;
    });

    afterEach(() => {
        mockRouter.isReady = false;
        mockRouter.query = {};
    });

    it('does not request Rx/Tx for aggregation ports', () => {
        const { store, unmount } = renderPorts([
            servicePort,
            aggregate,
            member,
        ]);

        expect(mockPowerStreamInterfaces).toContainEqual(['1/2/8', '1/2/9']);
        expect(mockPowerStreamInterfaces.flat()).not.toContain('ae20');
        unmount();
        store.dispatch(orchestratorApi.util.resetApiState());
    });
});
