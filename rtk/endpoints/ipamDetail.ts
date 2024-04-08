import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    IPAM_ADDRESS_BY_ID_PATH,
    IPAM_PREFIX_BY_ID_PATH,
} from '@/constants-surf';

const ipamDetailApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        // The return type for these endpoints "object" because the data is directly rendered in a table
        getIpamAddressById: builder.query<object, string>({
            query: (id) => `${IPAM_ADDRESS_BY_ID_PATH}/${id}`,
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
        getIpamPrefixById: builder.query<object, string>({
            query: (id) => `${IPAM_PREFIX_BY_ID_PATH}/${id}`,
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
    }),
});

export const {
    useGetIpamAddressByIdQuery,
    useGetIpamPrefixByIdQuery,
    useLazyGetIpamAddressByIdQuery,
    useLazyGetIpamPrefixByIdQuery,
} = ipamDetailApi;
