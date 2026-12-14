import { combineReducers, configureStore } from '@reduxjs/toolkit';

import { orchestratorApi } from '@/rtk/api';

// Importing the endpoint modules injects them into orchestratorApi
import './forms';
import './workflowGuides';

// The injected endpoints are not part of orchestratorApi's static type, hence the cast below
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const api = orchestratorApi as any;

const TRAVERSING_NAME = '../settings/search-index/reset';

const createStore = () =>
  configureStore({
    reducer: combineReducers({
      [orchestratorApi.reducerPath]: orchestratorApi.reducer,
      orchestratorConfig: () => ({
        orchestratorApiBaseUrl: 'http://api.test/api',
        graphqlEndpointCore: 'http://api.test/api/graphql',
        authActive: false,
      }),
    }),
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(orchestratorApi.middleware),
  });

describe('workflow names in API paths', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => jest.restoreAllMocks());

  it('does not send a start-process request for a name that changes the API path', async () => {
    const store = createStore();

    const result = await store.dispatch(
      api.endpoints.startProcess.initiate({ workflowName: TRAVERSING_NAME, userInputs: [] }),
    );

    expect(result.error).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not request a workflow guide for a name that changes the API path', async () => {
    const store = createStore();

    const result = await store.dispatch(api.endpoints.getWorkflowGuide.initiate({ workflowName: TRAVERSING_NAME }));

    expect(result.error).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
