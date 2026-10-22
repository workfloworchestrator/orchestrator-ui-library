import {
    BaseGraphQlResult,
    GraphQlResultPage,
    GraphqlQueryVariables,
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import type {
    NmsChassisInMaintenanceMode,
    NmsChassisSubscription,
} from '@/types';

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
          maintenanceMode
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

export const chassisInMaintenanceMode = `
query ChassisInMaintenanceMode {
  subscriptions(
    filterBy: [{field: "status", value: "active-disabled-initial-migrating-provisioning"}, {field: "product", value: "Node%"}]
    first: ${NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS}
    after: 0
  ) {
    page {
      subscriptionId
      description
      ... on NodeSubscription {
        node {
          nsoDeviceId
          maintenanceMode
        }
      }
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
        getChassisInMaintenanceMode: builder.query<
            NmsChassisInMaintenanceMode[],
            void
        >({
            query: () => ({
                document: chassisInMaintenanceMode,
            }),
            transformResponse: (
                response: NmsChassisResult<NmsChassisInMaintenanceMode>,
            ): NmsChassisInMaintenanceMode[] =>
                (response?.subscriptions?.page ?? []).filter(
                    (subscription) => subscription.node?.maintenanceMode,
                ),
        }),
    }),
});

export const { useGetChassisQuery, useGetChassisInMaintenanceModeQuery } =
    chassisApi;
