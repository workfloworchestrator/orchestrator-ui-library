import {
    BaseQueryTypes,
    IPAM_PREFIX_SUBSCRIPTIONS,
    IpPrefix,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { IPAM_PREFIX_FILTERS_PATH } from '@/constants-surf';
import { IpPrefixSubscription } from '@/types';

const ipamDetailApi = orchestratorApi.injectEndpoints({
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
    }),
});

export const { useGetIpamFiltersQuery, usePrefixSubscriptionsQuery } =
    ipamDetailApi;
