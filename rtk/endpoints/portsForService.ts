import {
    BaseGraphQlResult,
    CacheTagType,
    GraphQlResultPage,
    getCacheTag,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsServiceDetail } from '@/types';

export const serviceDetailQuery = `
    query SubscriptionDetail($subscriptionId: String!) {
        subscriptions(
            filterBy: { field: "subscriptionId", value: $subscriptionId }
        ) {
            page {
                ...ServiceWithProductBlocks
            }
        }
    }
`;

export const serviceWithProductBlocksFragment = `
fragment ServiceWithProductBlocks on SubscriptionInterface {
    subscriptionId
    description
    productBlockInstances {
        id
        subscription {
            subscriptionId
            description
            customer{
                shortcode
            }
        }
        parent
        productBlockInstanceValues
        subscriptionInstanceId
    }
}
`;

export type NmsServiceDetailResponse = {
    subscription: NmsServiceDetail;
} & BaseGraphQlResult;

export interface NmsServiceDetailResult {
    subscriptions: GraphQlResultPage<NmsServiceDetail>;
}

const portsForServicesApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getPortsForService: builder.query<
            NmsServiceDetailResponse,
            { subscriptionId: string }
        >({
            query: (variables) => ({
                document: serviceDetailQuery + serviceWithProductBlocksFragment,
                variables,
            }),
            transformResponse: (
                response: NmsServiceDetailResult,
            ): NmsServiceDetailResponse => {
                const subscription = response.subscriptions.page[0] || [];
                const pageInfo = response.subscriptions.pageInfo || {};

                return {
                    subscription,
                    pageInfo,
                };
            },
            providesTags: (result, error, queryArguments) => {
                if (!error && result) {
                    return getCacheTag(
                        CacheTagType.subscriptions,
                        queryArguments.subscriptionId,
                    );
                }
                return [];
            },
        }),
    }),
});

export const { useGetPortsForServiceQuery } = portsForServicesApi;
