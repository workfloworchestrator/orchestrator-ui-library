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
        id
        parentId
        description
        ports {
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
            id
            parentId
            type
        }
    }
}
`;

export type NmsPortType = NmsService | NmsPort | NmsPortSubscription | NmsSp;

export type NmsService = {
    type: 'SERVICE';
    description: string;
};

export type NmsPort = {
    type: 'port'; // was 'port'
    connector: string;
    fiberType: string;
    interface: string;
    nodeName: string;
    patch: string;
    physicalPort: string;
};

export type NmsPortSubscription = {
    type: 'port-subscription';
    owner: string;
    portMode: string;
    vlanRange: string;
};

// An SP always has ONE port, backend returns in this case a merged type
export type NmsSp =
    | Omit<NmsPort, 'type'> &
          (Omit<NmsPortSubscription, 'type'> & {
              type: 'SAP';
          });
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
export type ServicePortMetaData = FlatStructure<NmsPortType>;
type PortsForServicesResult = {
    servicePortsList: {
        id: number;
        parentId: number | null;
        description: string;
        ports: ServicePortMetaData[];
    };
};

// Return type of the transformResponse()
export type PortsForServicesResponse = Pick<
    PortsForServicesResult['servicePortsList'],
    'description' | 'ports' | 'id' | 'parentId'
>;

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
                transformResponse: (response: PortsForServicesResult) =>
                    response.servicePortsList,
                // Todo: add cache tags
            }),
        };
    },
});

export const { useGetPortsForServiceQuery, useGetPortsForServiceNewQuery } =
    portsForServicesApi;
