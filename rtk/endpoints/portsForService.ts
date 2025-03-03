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

export type ServicePortMetaData = FlatStructure & NmsPortType;

export type NmsPortType = NmsPort | NmsPortSubscription;

// This type can be used in the response typ as well as the view-type (for now)
export type NmsPort = {
    type: 'port';
    connector: string;
    fiberType: string;
    interface: string;
    nodeName: string;
    patch: string;
};

// Todo verify if some are nullable
export type NmsPortSubscription = {
    type: 'port-subscription';
    owner: string;
    portMode: string;
    vlanRange: string;
};

// Return type from graphql
type PortsForServicesResult = {
    servicePortsList: {
        children: ServicePortMetaData[];
        service: {
            name: string;
        };
    };
};

// Return type of the transformResponse()
export type PortsForServicesResponse = Pick<
    PortsForServicesResult['servicePortsList'],
    'service' | 'children'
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
