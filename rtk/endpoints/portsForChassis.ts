import {
    BaseQueryTypes,
    CacheTagType,
    WfoGraphqlErrorsMeta,
    getCacheTag,
    handleGraphqlMetaErrors,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName, NmsChassisPort } from '@/types';

export const portsForChassisQuery = `
query PortsForChassis($chassisName: String!) {
    chassis(filter: {name: $chassisName}) {
        id
        ports {
            subscriptionId
            speed
            portId
            patch
            name
            description
            circuitId
            subscription {
                productBlocks(resourceTypes: ["maintenance_mode"]) {
                    resourceTypes
                }
                product {
                    type
                }
            }
        }
    }
}`;

export type PortsForChassisQueryVariables = {
    chassisName: string;
};

export type NmsChassisPortsApiResponse = {
    chassis: {
        id: string;
        ports: NmsChassisPort[];
    };
};

export type NmsChassisPortsResponse = {
    imsNodeId: string;
    ports: NmsChassisPort[];
};

const portsForChassisApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getPortsForChassis: build.query<
            NmsChassisPortsResponse,
            PortsForChassisQueryVariables
        >({
            query: (variables) => ({
                document: portsForChassisQuery,
                variables,
            }),
            transformResponse: (
                result: NmsChassisPortsApiResponse,
                meta: WfoGraphqlErrorsMeta,
            ): NmsChassisPortsResponse => {
                if (!result) {
                    return {
                        imsNodeId: '',
                        ports: [],
                    };
                }
                handleGraphqlMetaErrors(meta, !result.chassis);
                return {
                    imsNodeId: result.chassis?.id.toString() ?? '',
                    ports: result.chassis?.ports ?? [],
                };
            },
            providesTags: getCacheTag(CacheTagType.subscriptions),
            extraOptions: {
                apiName: ApiName.GRAPHQL_FEDERATION,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetPortsForChassisQuery } = portsForChassisApi;
