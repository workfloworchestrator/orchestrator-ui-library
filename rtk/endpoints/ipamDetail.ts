import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { IPAM_ADDRESS_BY_ID_PATH } from '@/constants-surf';

const ipamDetailApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        // The return type is "object" because the data is directly rendered in a table
        getIpamDetail: builder.query<object, string>({
            query: (id) => `${IPAM_ADDRESS_BY_ID_PATH}/${id}`,
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
    }),
});

export const { useGetIpamDetailQuery, useLazyGetIpamDetailQuery } =
    ipamDetailApi;
