import {
    BaseQueryTypes,
    IPAM_PREFIX_SUBSCRIPTIONS,
    IpPrefix,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import {
    IPAM_FREE_SUBNETS_ENDPOINT,
    IPAM_PREFIX_FILTERS_PATH,
} from '@/constants-surf';
import { IpPrefixSubscription } from '@/types';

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
                url: IPAM_PREFIX_SUBSCRIPTIONS,
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            }),
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
        getAllFreeSubnets: builder.query<
            IpPrefixSubscription[],
            { networkAddressesWithPrefixLen: string[] }
        >({
            queryFn: async (args, api, extraOptions, fetchWithBaseQuery) => {
                const promises = args.networkAddressesWithPrefixLen.map(
                    (address) =>
                        fetchWithBaseQuery(
                            `${IPAM_FREE_SUBNETS_ENDPOINT}/${address}`,
                        ),
                );
                const results = await Promise.all(promises);
                const errors = results.filter((result) => result.error);
                if (errors.length > 0) {
                    console.error('Error fetching free prefixes: ', errors);
                }
                const formattedData = results.flatMap((result, index) => {
                    const parentAddress =
                        args.networkAddressesWithPrefixLen[index];
                    return (result.data || []).map((prefix) => ({
                        id: 0,
                        description: '',
                        state: 0,
                        subscription_id: '',
                        start_date: 0,
                        customer_id: '',
                        parent: parentAddress,
                        prefix: prefix,
                        network_address_as_int: '',
                        prefixlen: prefix.split('/')[1],
                        family: prefix.includes(':') ? 6 : 4,
                    }));
                });

                return { data: formattedData };
            },
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
    }),
});

export const {
    useGetIpamFiltersQuery,
    usePrefixSubscriptionsQuery,
    useGetAllFreeSubnetsQuery,
} = lirPrefixApi;
