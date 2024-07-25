import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName, NmsChassisPort } from '@/types';

export const portsForChassisQuery = `
query PortsForChassis($chassisName: String!) {
  chassis(filter: {name: $chassisName}) {
    ports {
      subscriptionId
      speed
      portId
      patch
      name
      description
      circuitId
    }
  }
}`;

export type PortsForChassisQueryVariables = {
    chassisName: string;
};

export type NmsChassisPortsResponse = {
    chassis: {
        ports: NmsChassisPort[];
    };
};

const portsForChassisApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getPortsForChassis: build.query<
            NmsChassisPort[],
            PortsForChassisQueryVariables
        >({
            query: (variables) => ({
                document: portsForChassisQuery,
                variables,
            }),
            transformResponse: (
                result: NmsChassisPortsResponse,
            ): NmsChassisPort[] => {
                return result.chassis.ports;
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_FEDERATION,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetPortsForChassisQuery } = portsForChassisApi;
