import {
    BaseGraphQlResult,
    GraphQlResultPage,
    GraphqlQueryVariables,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsChassis } from '@/types';

export const chassis = `
query ChassisList (
    $first: Int!
    $after: Int!
    $sortBy: [GraphqlSort!]
    $query: String
) {
  subscriptions(
    filterBy: [{field: "status", value: "active-disabled-initial-migrating-provisioning"}, {field: "product", value: "Node"}]
    first: $first
    after: $after
    sortBy: $sortBy
    query: $query
  ) {
    page {
      ... on NodeSubscription {
        node {
          nodeLocation
        }
        description
        status
        subscriptionId
        note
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
    chassis: NmsChassis[];
} & BaseGraphQlResult;

interface NmsChassisResult<T = NmsChassis> {
    subscriptions: GraphQlResultPage<T>;
}

const chassisApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getChassis: builder.query<
            NmsChassisResponse,
            GraphqlQueryVariables<NmsChassis>
        >({
            query: (variables) => ({
                document: chassis,
                variables,
            }),
            transformResponse: (
                response: NmsChassisResult,
            ): NmsChassisResponse => {
                const subscriptions = response.subscriptions.page || [];
                const pageInfo = response.subscriptions.pageInfo || {};
                return {
                    chassis: subscriptions,
                    pageInfo,
                };
            },
        }),
    }),
});

export const { useGetChassisQuery } = chassisApi;
