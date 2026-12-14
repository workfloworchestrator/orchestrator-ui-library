import Router from 'next/router';
import { ReadableStream, TransformStream, WritableStream } from 'stream/web';
import { TextDecoder, TextEncoder } from 'util';
import { MessageChannel, MessagePort } from 'worker_threads';

import { orchestratorApi } from '@orchestrator-ui/orchestrator-ui-components';
import { configureStore } from '@reduxjs/toolkit';

import { surfFormsApi } from './forms';

jest.mock('next/router', () => ({
    __esModule: true,
    default: { router: { query: {} } },
}));

const mockRouter = Router as unknown as {
    router: { query: Record<string, string> };
};
jest.mock('next-auth/react', () => ({
    getSession: async () => null,
    signOut: () => undefined,
}));

const makeStore = () =>
    configureStore({
        reducer: {
            [orchestratorApi.reducerPath]: orchestratorApi.reducer,
            orchestratorConfig: () => ({
                orchestratorApiBaseUrl: 'http://api.test/api',
                authActive: false,
            }),
            customApis: () => [
                { apiName: 'cim', apiBaseUrl: 'http://cim.test/api' },
            ],
        },
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware().concat(orchestratorApi.middleware),
    });

type SubmittedRequest = {
    url: string;
    method: string;
    body: object[];
    contentType: string | null;
};

describe('standard start process API with SURF task inputs', () => {
    const originalFetch = global.fetch;
    let submittedRequests: SubmittedRequest[];

    beforeAll(() => {
        Object.assign(globalThis, {
            ReadableStream,
            TransformStream,
            WritableStream,
            TextDecoder,
            TextEncoder,
            MessageChannel,
            MessagePort,
        });
        const { Headers, Request, Response } = jest.requireActual('undici');
        Object.assign(globalThis, { Headers, Request, Response });
    });

    beforeEach(() => {
        mockRouter.router.query = {};
        submittedRequests = [];
        global.fetch = jest.fn(async (input: RequestInfo | URL) => {
            const request = input as Request;
            submittedRequests.push({
                url: request.url,
                method: request.method,
                body: await request.json(),
                contentType: request.headers.get('Content-Type'),
            });

            return new Response(JSON.stringify({ id: 'process-1' }), {
                status: 201,
                headers: { 'Content-Type': 'application/json' },
            });
        }) as typeof fetch;
    });

    afterEach(() => {
        global.fetch = originalFetch;
    });

    it('posts the selected circuit before the empty form and later displayed pages', async () => {
        mockRouter.router.query = { olo_circuit_id: '42' };
        const store = makeStore();
        const displayedHistory = [
            { olo_circuit_id: '42' },
            { ticket_choice: 'CHG-123' },
            { start_time: 1792616400, end_time: 1792620000 },
        ];

        await store.dispatch(
            surfFormsApi.endpoints.startProcess.initiate({
                workflowName: 'task_fiber_planned_work',
                userInputs: [],
            }),
        );
        await store.dispatch(
            surfFormsApi.endpoints.startProcess.initiate({
                workflowName: 'task_fiber_planned_work',
                userInputs: displayedHistory,
            }),
        );

        expect(submittedRequests).toEqual([
            {
                url: 'http://api.test/api/processes/task_fiber_planned_work',
                method: 'POST',
                body: [{ selected_olo_circuit_id: 42 }],
                contentType: 'application/json',
            },
            {
                url: 'http://api.test/api/processes/task_fiber_planned_work',
                method: 'POST',
                body: [{ selected_olo_circuit_id: 42 }, ...displayedHistory],
                contentType: 'application/json',
            },
        ]);
    });

    it('starts the task with an empty bootstrap when another fiber can be chosen', async () => {
        const store = makeStore();

        await store.dispatch(
            surfFormsApi.endpoints.startProcess.initiate({
                workflowName: 'task_fiber_planned_work',
                userInputs: [],
            }),
        );

        expect(submittedRequests[0].body).toEqual([{}]);
    });

    it('does not send a request for a workflow name that changes the API path', async () => {
        const store = makeStore();
        jest.spyOn(console, 'error').mockImplementation(() => undefined);

        const result = await store.dispatch(
            surfFormsApi.endpoints.startProcess.initiate({
                workflowName: '../settings/search-index/reset',
                userInputs: [],
            }),
        );

        expect(result.error).toBeDefined();
        expect(submittedRequests).toEqual([]);
    });

    it.each([
        ['a regular form key', 'create_ticket_form', 1],
        ['a form key that changes the API path', '../../admin%23', 0],
    ])(
        'sends %s to the CIM forms API only when it is one path segment',
        async (_label, formKey, expectedRequests) => {
            const store = makeStore();
            jest.spyOn(console, 'error').mockImplementation(() => undefined);

            await store.dispatch(
                surfFormsApi.endpoints.cimForm.initiate({
                    formKey,
                    userInputs: [],
                }),
            );

            expect(submittedRequests).toHaveLength(expectedRequests);
            submittedRequests.forEach(({ url }) =>
                expect(url).toBe(`http://cim.test/api/forms/${formKey}`),
            );
        },
    );

    it('preserves the existing request for other workflows with an OLO URL context', async () => {
        mockRouter.router.query = { olo_circuit_id: '42' };
        const store = makeStore();
        const userInputs = [
            { subscription_id: 'subscription-1', note: 'Updated' },
        ];

        await store.dispatch(
            surfFormsApi.endpoints.startProcess.initiate({
                workflowName: 'modify_note',
                userInputs,
            }),
        );

        expect(submittedRequests).toEqual([
            {
                url: 'http://api.test/api/processes/modify_note',
                method: 'POST',
                body: userInputs,
                contentType: 'application/json',
            },
        ]);
    });
});
