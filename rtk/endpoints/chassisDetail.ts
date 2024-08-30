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
            }
        }
    }
`;

export type ChassisDetailResponse = {
    chassis: SubscriptionDetail;
};

const subscriptionListApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getChassisDetail: builder.query<
            ChassisDetailResponse,
            GraphqlQueryVariables<Subscription>
        >({
            query: (variables) => ({
                document: chassisDetailQuery + subscriptionDetailFragment,
                variables,
            }),
            transformResponse: (
                response: SubscriptionsResult<SubscriptionDetail>,
            ): ChassisDetailResponse => {
                const chassis = response.subscriptions.page[0] || [];
                return {
                    chassis,
                };
            },
        }),
    }),
});

export const { useGetChassisDetailQuery } = subscriptionListApi;
