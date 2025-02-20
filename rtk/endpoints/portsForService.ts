import {
    BaseGraphQlResult,
    BaseQueryTypes,
    CacheTagType,
    GraphQlResultPage,
    getCacheTag,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName, NmsServiceDetail } from '@/types';

export const serviceDetailQuery = `
    query ServiceDetail($subscriptionId: String!) {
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

export const portsForServicesQuery = `
query MyQuery($subscriptionId: UUID!) {
    servicePortsList(subscriptionId: $subscriptionId) {
        children {
            connector
            fiberType
            interface
            nodeName
            patch
            physicalPort
            owner
            portMode
            title
            vlanRange
        }
        service {
            name
        }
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
        getPortsForServiceNew: builder.query<
            // Todo add type
            unknown,
            { subscriptionId: string }
        >({
            query: (variables) => ({
                document: portsForServicesQuery,
                variables,
            }),
            extraOptions: {
                baseQueryType: BaseQueryTypes.graphql,
                apiName: ApiName.GRAPHQL_NMS_PARSER,
            },
        }),
    }),
});

export const { useGetPortsForServiceQuery, useGetPortsForServiceNewQuery } =
    portsForServicesApi;
