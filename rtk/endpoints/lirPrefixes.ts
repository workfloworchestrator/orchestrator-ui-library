import {
    BaseQueryTypes,
    IpPrefix,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import {
    IPAM_FREE_SUBNETS_ENDPOINT,
    IPAM_PREFIX_FILTERS_PATH,
    IPAM_PREFIX_SUBSCRIPTIONS_PATH,
    LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER,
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
                const results = (await Promise.all(promises)) as {
                    data: string[];
                    error?: FetchBaseQueryError;
                }[];
                const errors = results.filter((result) => result.error);
                if (errors.length > 0) {
                    console.error('Error fetching free prefixes: ', errors);
                }
                const formattedData: IpPrefixSubscription[] = results.flatMap(
                    (result, index) => {
                        const parentAddress =
                            args.networkAddressesWithPrefixLen[index];
                        const data = result?.data || [];
                        return data.map((prefix: string) => ({
                            id: 0,
                            description: '',
                            state: 0,
                            subscription_id: '',
                            start_date:
                                Date.now() /
                                LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER,
                            customer_id: '',
                            parent: parentAddress,
                            prefix: prefix,
                            network_address_as_int: 0,
                            prefixlen: parseInt(prefix.split('/')[1]),
                            family: prefix.includes(':') ? 6 : 4,
                            version: 0,
                        }));
                    },
                );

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
