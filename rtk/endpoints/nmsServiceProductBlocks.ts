import {
    BaseGraphQlResult,
    BaseQueryTypes,
    CacheTagType,
    GraphQlResultPage,
    getCacheTag,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName, NmsServiceDetail } from '@/types';

// DEPRECATED - use NmsServiceProductBlocksResponse instead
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
// END OF DEPRECATED

// This query returns a flattened tree of all product blocks related to a service.
// That means it traverses down from the provided subscription (by subscriptionId) to return all product blocks, resolve
// any subscriptions it might encounter and return all product blocks under those subscriptions as well and so on.
export const nmsServiceProductBlocksQuery = `
query NmsServiceProductBlocksQuery($subscriptionId: UUID!) {
  productBlocks(subscriptionId: $subscriptionId) {
    data {
      id
      parent
      tags
      kv {
        __typename
        ... on StrKeyValueType {
          key
          strValue:value
        }
        ... on IntKeyValueType {
          key
          intValue:value
        }
        ... on BoolKeyValueType {
          key
          boolValue:value
        }
      }
    }
  }
}
`;

// Data from backend:
type GqlStrKeyValueType = {
    __typename: 'StrKeyValueType';
    strValue: string | null;
};
type GqlIntKeyValueType = {
    __typename: 'IntKeyValueType';
    intValue: number | null;
};
type GqlBoolKeyValueType = {
    __typename: 'BoolKeyValueType';
    boolValue: boolean | null;
};
type GqlKeyValueType = {
    key: string;
} & (GqlStrKeyValueType | GqlIntKeyValueType | GqlBoolKeyValueType);

export interface FlatProductBlock {
    id: string;
    parent: string | null;
    tags: string[];
    kv: GqlKeyValueType[];
}

export type NmsServiceProductBlocksResult = {
    productBlocks: {
        data: FlatProductBlock[];
    };
};

// DEPRECATED - use NmsServiceProductBlocksResponse instead
export type NmsServiceDetailResponse = {
    subscription: NmsServiceDetail;
} & BaseGraphQlResult;

export interface NmsServiceDetailResult {
    subscriptions: GraphQlResultPage<NmsServiceDetail>;
}
// END OF DEPRECATED

const npmPortDetailsForServiceApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => {
        return {
            getPortsForService: builder.query<
                NmsServiceDetailResponse,
                { subscriptionId: string }
            >({
                query: (variables) => ({
                    document:
                        serviceDetailQuery + serviceWithProductBlocksFragment,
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
            getNmsServiceProductBlocks: builder.query<
                NmsServiceProductBlocksResult,
                { subscriptionId: string }
            >({
                query: (variables) => ({
                    document: nmsServiceProductBlocksQuery,
                    variables,
                }),
                extraOptions: {
                    baseQueryType: BaseQueryTypes.graphql,
                    apiName: ApiName.GRAPHQL_NMS_PARSER,
                },
            }),
        };
    },
});

export const {
    useGetPortsForServiceQuery,
    useGetNmsServiceProductBlocksQuery,
} = npmPortDetailsForServiceApi;
