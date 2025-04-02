import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import { ApiName } from '@/types';

export const portsForCustomer = `
query PortsForCustomer($customerId: UUID!) {
  customerPortList(customerId: $customerId) {
    subscriptionId
    description
    customerDescription
    interface
    nodeName
    patch
    services {
      customerDescriptions {
        customerId
        description
      }
      description
      subscriptionId
      vlanrange
    }
  }
}`;

export type NmsCustomerDescription = {
    customerId: string;
    description: string;
};
export type NmsPortService = {
    customerDescriptions: NmsCustomerDescription[];
    description: string;
    subscriptionId: string;
    vlanrange: string;
};
export type NmsCustomerPort = {
    subscriptionId: string;
    description: string;
    customerDescription: string;
    interface: string;
    nodeName: string;
    patch: string;
    services: NmsPortService[];
};

export type NmsCustomerDetailPortsResponse = {
    customerPortList: NmsCustomerPort[];
};

export type NmsCustomerDetailPortsQueryVariables = {
    customerId: string;
};

const portsForCustomerApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getPortsForCustomer: build.query<
            NmsCustomerPort[],
            NmsCustomerDetailPortsQueryVariables
        >({
            query: (variables) => ({
                document: portsForCustomer,
                variables,
            }),
            transformResponse: (
                result: NmsCustomerDetailPortsResponse,
            ): NmsCustomerPort[] => result.customerPortList,
            transformErrorResponse(error: FetchBaseQueryError): unknown {
                return error;
            },
            extraOptions: {
                baseQueryType: BaseQueryTypes.graphql,
                apiName: ApiName.GRAPHQL_NMS_PARSER,
            },
        }),
    }),
});

export const { useGetPortsForCustomerQuery } = portsForCustomerApi;
