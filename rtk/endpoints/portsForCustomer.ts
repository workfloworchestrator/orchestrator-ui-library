import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import { ApiName, NmsChassisSubscription } from '@/types';

export const portsForCustomer = `
query PortsForCustomer($customerId: String!) {
  customer(organisationId: $customerId) {
    subscriptions(productsIncludedFilter: "Node") {
      description
      subscriptionId
      ... on NodeSubscription {
        node {
          chassis {
            name
            ports {
              name
              description
              speed
              patch
              subscriptionId
            }
            id
          }
        }
      }
    }
  }
}`;

export type NmsCustomerDetailPortsResponse = {
    customer: {
        subscriptions: NmsChassisSubscription[];
    };
};

export type NmsCustomerDetailPortsQueryVariables = {
    customerId: string;
};

const portsForCustomerApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getPortsForCustomer: build.query<
            NmsChassisSubscription[],
            NmsCustomerDetailPortsQueryVariables
        >({
            query: (variables) => ({
                document: portsForCustomer,
                variables,
            }),
            transformResponse: (
                result: NmsCustomerDetailPortsResponse,
            ): NmsChassisSubscription[] => {
                return result.customer.subscriptions;
            },
            transformErrorResponse(error: FetchBaseQueryError): unknown {
                return error;
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_FEDERATION,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetPortsForCustomerQuery } = portsForCustomerApi;
