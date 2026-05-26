import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName, SubscriptionWithInUseBySubscriptions } from '@/types';

export const portVlansQuery = `
query PortVlans($subscriptionId: UUID!) {
  portVlans(subscriptionId: $subscriptionId) {
    description
    subscriptionId
    vlans
  }
}`;

export type VlansForPortSubscriptionQueryVariables = {
    subscriptionId: string;
};

type PortVlansItem = {
    description: string;
    subscriptionId: string;
    vlans: string;
};

type PortVlansApiResponse = {
    portVlans: PortVlansItem[];
};

const vlansForPortApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getVlansForPortSubscription: build.query<
            SubscriptionWithInUseBySubscriptions,
            VlansForPortSubscriptionQueryVariables
        >({
            query: (variables) => ({
                document: portVlansQuery,
                variables,
            }),
            transformResponse: (
                result: PortVlansApiResponse,
                _meta: unknown,
                arg: VlansForPortSubscriptionQueryVariables,
            ): SubscriptionWithInUseBySubscriptions => {
                return {
                    subscriptionId: arg.subscriptionId,
                    inUseBy: (result?.portVlans ?? []).map((item) => ({
                        subscriptionId: item.subscriptionId,
                        description: item.description,
                        saps: [
                            {
                                vlanrange: item.vlans,
                                portSubscriptionId: arg.subscriptionId,
                            },
                        ],
                        inUseBy: [],
                    })),
                };
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_NMS_PARSER,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetVlansForPortSubscriptionQuery } = vlansForPortApi;
