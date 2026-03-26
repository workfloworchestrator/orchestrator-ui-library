import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    IPAM_FREE_LIR_PREFIXES_PATH,
    IPAM_PREFIX_FILTERS_PATH,
    IPAM_PREFIX_SUBSCRIPTIONS_PATH,
    LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER,
} from '@/constants-surf';
import {
    FreeLirPrefixesResponse,
    IpPrefix,
    IpPrefixSubscription,
} from '@/types';

const lirPrefixApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getIpamFilters: builder.query<IpPrefix[], void>({
            query: () => IPAM_PREFIX_FILTERS_PATH,
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
        prefixSubscriptions: builder.query<IpPrefixSubscription[], void>({
            query: () => ({
                url: IPAM_PREFIX_SUBSCRIPTIONS_PATH,
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            }),
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
        getFreeLirPrefixes: builder.query<IpPrefixSubscription[], void>({
            query: () => IPAM_FREE_LIR_PREFIXES_PATH,
            transformResponse: (response: FreeLirPrefixesResponse[]) =>
                response.flatMap(({ root_prefix, free_lir_prefixes }) =>
                    free_lir_prefixes.map((prefix) => ({
                        id: 0,
                        description: '',
                        state: 0,
                        subscription_id: '',
                        start_date:
                            Date.now() / LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER,
                        customer_id: '',
                        parent: root_prefix,
                        prefix,
                        network_address_as_int: 0,
                        prefixlen: parseInt(prefix.split('/')[1]),
                        family: prefix.includes(':') ? 6 : 4,
                        version: 0,
                    })),
                ),
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
    }),
});

export const {
    useGetIpamFiltersQuery,
    usePrefixSubscriptionsQuery,
    useGetFreeLirPrefixesQuery,
} = lirPrefixApi;
