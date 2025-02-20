import { Subscription } from 'react-redux';

import {
    GraphqlQueryVariables,
    SubscriptionDetail,
    SubscriptionsResult,
    orchestratorApi,
    subscriptionDetailFragment,
} from '@orchestrator-ui/orchestrator-ui-components';

export const chassisDetailQuery = `query ChassisDetail(
        $query: String
    ) {
        subscriptions(query: $query) {
            page {
                ...SubscriptionDetail
                ... on NodeSubscription {
                    node {
                        imsNodeId
                    }
                }
            }
        }
    }
`;

export type ChassisDetailResponse = {
    chassis: SubscriptionDetail;
};

export type ChassisDetailQueryVariables = {
    query: string;
};

const subscriptionListApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getChassisDetail: builder.query<
            ChassisDetailResponse,
            GraphqlQueryVariables<Subscription>
        >({
            query: (variables: ChassisDetailQueryVariables) => ({
                document: chassisDetailQuery + subscriptionDetailFragment,
                variables,
            }),
            transformResponse: (
                response: SubscriptionsResult<SubscriptionDetail>,
            ): ChassisDetailResponse => {
                if (response.subscriptions.page.length > 1) {
                    console.error(
                        `The ChassisDetail query returned ${response.subscriptions.page.length} results but expected 1`,
                    );
                }
                const chassis = response.subscriptions.page[0] || [];
                return {
                    chassis,
                };
            },
        }),
    }),
});

export const { useGetChassisDetailQuery } = subscriptionListApi;
