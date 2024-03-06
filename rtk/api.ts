import { getSession } from 'next-auth/react';

import {
    BaseQueryTypes,
    WfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query';
import { graphqlRequestBaseQuery } from '@rtk-query/graphql-request-base-query';

import { RootState } from '@/rtk/store';

const prepareHeaders = async (headers: Headers) => {
    const session = (await getSession()) as WfoSession;
    if (session?.accessToken) {
        headers.set('Authorization', `Bearer ${session.accessToken}`);
    }
    return headers;
};

type ExtraOptions = {
    baseQueryType?: BaseQueryTypes;
};

export const surfApi = createApi({
    reducerPath: 'surfApi',
    baseQuery: (args, api, extraOptions: ExtraOptions) => {
        const { baseQueryType } = extraOptions || {};

        const state = api.getState() as RootState;
        const { surfApiBaseUrl, graphqlEndpointSurf } = state.surfConfig;

        // switch (baseQueryType) {
        //     case BaseQueryTypes.fetch:
        //         const fetchFn = fetchBaseQuery({
        //             baseUrl: surfApiBaseUrl,
        //             prepareHeaders,
        //         });
        //         return fetchFn(args, api, {});
        //     default:
        //         const graphqlFn = graphqlRequestBaseQuery({
        //             url: graphqlEndpointSurf,
        //             prepareHeaders,
        //         });
        //         return graphqlFn(args, api, {});
        // }
    },
    endpoints: () => ({}),
    tagTypes: [],
});
