import {
    BaseGraphQlResult,
    BaseQueryTypes,
    CacheTagType,
    GraphQlResultPage,
    getCacheTag,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { FlatStructure } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import { ApiName, NmsServiceDetail } from '@/types';

// Todo move to types
export type SubscriptionProductBlock = {
    type: 'SUBSCRIPTION';
    data: {
        [p: string]: string | number | boolean;
    };
};

export type VcProductBlock = {
    type: 'VC';
    data: {
        [p: string]: string | number | boolean;
    };
};

export type SapProductBlock = {
    type: 'SAP';
    data: {
        [p: string]: string | number | boolean;
    };
};

export type PortProductBlock = {
    type: 'PORT';
    data: {
        [p: string]: string | number | boolean;
    };
};

export type ImsProductBlock = {
    type: 'IMS';
    data: {
        [p: string]: string | number | boolean;
    };
};

// This is some fallback, not sure what to do with it yet
export type UnknownProductBlock = {
    type: string;
    data: {
        [p: string]: string | number | boolean;
    };
};

export type NmsProductBlock =
    | SubscriptionProductBlock
    | VcProductBlock
    | SapProductBlock
    | PortProductBlock
    | ImsProductBlock
    | UnknownProductBlock;
// --- END ---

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

export type NmsPortType = NmsService | NmsPort | NmsPortSubscription;

export type NmsService = {
    __typename: 'SERVICE';
    description: string;
};

// Todo consider renaming to PortType
export type NmsPort = {
    __typename: 'PortType';
    connector: string;
    fiberType: string;
    interface: string;
    nodeName: string;
    owner: string;
    patch: string;
    physicalPort: string;
    portMode: string;
    subscriptionId: string;
    title: string;
    vlanRange: string | null;
};

// Todo consider renaming to ParentType
export type NmsPortSubscription = {
    __typename: 'ParentType';
    description: string;
    subscriptionId: string;
    owner: string;
    portMode: string;
    vlanRange: string | null;
};

// An SP always has ONE port, backend returns in this case a merged type
// todo might not be needed
// export type NmsSp =
//     | Omit<NmsPort, 'type'> &
//           (Omit<NmsPortSubscription, 'type'> & {
//               type: 'SAP';
//           });
// export type NmsSp = Pick<
//     NmsPortSubscription,
//     'portMode' | 'owner' | 'vlanRange'
// > &
//     Pick<
//         NmsPort,
//         | 'connector'
//         | 'fiberType'
//         | 'interface'
//         | 'nodeName'
//         | 'patch'
//         | 'physicalPort'
//     > & {
//         type: 'SAP';
//     };

// Return type from graphql
// export type ServicePortMetaData = FlatStructure<NmsPortType>;
// type PortsForServicesResult = {
//     servicePortsList: {
//         id: number;
//         parentId: number | null;
//         description: string;
//         ports: ServicePortMetaData[];
//     };
// };

// Data from backend:
type GqlStrKeyValueType = { __typename: 'StrKeyValueType'; strValue: string };
type GqlIntKeyValueType = { __typename: 'IntKeyValueType'; intValue: number };
type GqlBoolKeyValueType = {
    __typename: 'BoolKeyValueType';
    boolValue: boolean;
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

// Return type of the transformResponse()
export type PortsForServicesResponse = FlatStructure<{
    tags: string[];
    type: string;
    data: {
        [key: string]: string | number | boolean;
    };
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
                        (
                            productBlocks,
                        ): FlatStructure<
                            NmsProductBlock & {
                                tags: string[];
                            }
                        > => ({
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
