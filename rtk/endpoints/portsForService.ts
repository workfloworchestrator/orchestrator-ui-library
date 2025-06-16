import {
    BaseGraphQlResult,
    BaseQueryTypes,
    CacheTagType,
    GraphQlResultPage,
    getCacheTag,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { FlatStructure } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import {
    ApiName,
    NmsProductBlock,
    NmsProductBlockBaseData,
    NmsServiceDetail,
} from '@/types';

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
query PortsForServicesQuery($subscriptionId: UUID!) {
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

export type PortsForServicesResult = {
    productBlocks: {
        data: FlatStructure<{
            tags: string[];
            type: string;
            kv: GqlKeyValueType[];
        }>[];
    };
};

export type PortsForServicesResponse = FlatStructure<{
    tags: string[];
    type: string;
    data: NmsProductBlockBaseData;
}>[];

export type NmsServiceDetailResponse = {
    subscription: NmsServiceDetail;
} & BaseGraphQlResult;

export interface NmsServiceDetailResult {
    subscriptions: GraphQlResultPage<NmsServiceDetail>;
}

const portsForServicesApi = orchestratorApi.injectEndpoints({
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
            getPortsForServiceNew: builder.query<
                PortsForServicesResponse,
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
                transformResponse: (response: PortsForServicesResult) => {
                    const resultProductBlocks = response.productBlocks.data.map(
                        (productBlockData) => {
                            const transformedKv = productBlockData.kv.map(
                                (kv) => {
                                    switch (kv.__typename) {
                                        case 'StrKeyValueType':
                                            return {
                                                key: kv.key,
                                                value: kv.strValue,
                                            };
                                        case 'IntKeyValueType':
                                            return {
                                                key: kv.key,
                                                value: kv.intValue,
                                            };
                                        case 'BoolKeyValueType':
                                            return {
                                                key: kv.key,
                                                value: kv.boolValue,
                                            };
                                        default:
                                            return {
                                                key: 'noKey',
                                                value: 'noValue',
                                            };
                                    }
                                },
                            );

                            const { id, parent, tags } = productBlockData;
                            return {
                                id,
                                parent,
                                tags,
                                kv: transformedKv,
                            };
                        },
                    );

                    return resultProductBlocks.map(
                        (productBlocks): FlatStructure<NmsProductBlock> => ({
                            id: productBlocks.id,
                            parent: productBlocks.parent,
                            tags: productBlocks.tags,
                            type: productBlocks.tags[0],
                            data: Object.fromEntries(
                                productBlocks.kv.map((kv) => [
                                    kv.key,
                                    kv.value,
                                ]),
                            ),
                        }),
                    );
                },
                // Todo: add cache tags
            }),
        };
    },
});

export const { useGetPortsForServiceQuery, useGetPortsForServiceNewQuery } =
    portsForServicesApi;
