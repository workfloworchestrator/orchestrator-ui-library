import {
    BaseGraphQlResult,
    GraphQlResultPage,
    GraphqlQueryVariables,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import type { NmsChassisSubscription } from '@/types';

export const chassis = `
query ChassisList (
    $first: Int!
    $after: Int!
    $sortBy: [GraphqlSort!]
    $query: String
) {
  subscriptions(
    filterBy: [{field: "status", value: "active-disabled-initial-migrating-provisioning"}, {field: "product", value: "Node%"}]
    first: $first
    after: $after
    sortBy: $sortBy
    query: $query
  ) {
    page {
      description
      status
      subscriptionId
      note
      ... on NodeSubscription {
        node {
          nsoDeviceId
          nodeLocation
        }
      }
      product {
        tag
      }
    }
    pageInfo {
      endCursor
      hasNextPage
      hasPreviousPage
      startCursor
      totalItems
    }
  }
}
`;

export type NmsChassisResponse = {
    chassis: NmsChassisSubscription[];
} & BaseGraphQlResult;

interface NmsChassisResult<T = NmsChassisSubscription> {
    subscriptions: GraphQlResultPage<T>;
}

const chassisApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getChassis: builder.query<
            NmsChassisResponse | undefined,
            GraphqlQueryVariables<NmsChassisSubscription>
        >({
            query: (variables) => ({
                document: chassis,
                variables,
            }),
            transformResponse: (
                response: NmsChassisResult,
            ): NmsChassisResponse | undefined => {
                const subscriptions = response?.subscriptions?.page;
                const pageInfo = response?.subscriptions?.pageInfo;

                return response
                    ? {
                          chassis: subscriptions,
                          pageInfo,
                      }
                    : undefined;
            },
        }),
    }),
});

export const { useGetChassisQuery } = chassisApi;
