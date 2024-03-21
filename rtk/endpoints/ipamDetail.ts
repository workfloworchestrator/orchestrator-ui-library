import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

const ipamDetailApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getIpamDetail: builder.query({
            // Todo: add constant
            query: (variables) => `/surf/ipam/address_by_id/${variables}`,
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
    }),
});

export const { useGetIpamDetailQuery, useLazyGetIpamDetailQuery } =
    ipamDetailApi;
