import {
    BaseGraphQlResult,
    GraphqlFilter,
    GraphqlQueryVariables,
    Subscription,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    RelatedSubscriptionForChassis,
    RelatedSubscriptionsForChassisResult,
} from '@/types';

const relatedSubscriptionsForChassisQuery = `
query RelatedSubscriptions($subscriptionId: String!, $first: Int!, $after: Int!, $sortBy: [GraphqlSort!], $relatedSubscriptionsFilter: [GraphqlFilter!]) {
    subscriptions(filterBy: {value: $subscriptionId, field: "subscriptionId"}) {
        page {
            subscriptionId
            inUseBySubscriptions(
                first: $first
                after: $after
                sortBy: $sortBy
                filterBy: $relatedSubscriptionsFilter,
                inUseByFilter: {statuses: ["active"], recurseProductTypes: ["Port", "IPPP"]}
            ) {
                page {
                    subscriptionId
                    ...CustomerInfo
                    description
                    note
                    product {
                        tag
                        productType
                    }
                }
                pageInfo {
                    endCursor
                    hasNextPage
                    hasPreviousPage
                    startCursor
                    totalItems
                    sortFields
                    filterFields
                }
            }
        }
    }
}
`;

const customerInfoFragment = `
fragment CustomerInfo on SubscriptionInterface {
    customer {
        customerId
        fullname
        shortcode
    }
}
`;

export type RelatedSubscriptionsForChassisResponse = {
    relatedSubscriptions: RelatedSubscriptionForChassis[];
} & BaseGraphQlResult;

type RelatedSubscriptionsForChassisVariables =
    GraphqlQueryVariables<RelatedSubscriptionForChassis> &
        Pick<Subscription, 'subscriptionId'> & {
            relatedSubscriptionsFilter?: GraphqlFilter<Subscription>[];
        };

const relatedSubscriptionsForChassisApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getRelatedSubscriptionsForChassis: build.query<
            RelatedSubscriptionsForChassisResponse,
            RelatedSubscriptionsForChassisVariables
        >({
            query: (variables) => ({
                document:
                    relatedSubscriptionsForChassisQuery + customerInfoFragment,
                variables,
            }),
            transformResponse: (
                result: RelatedSubscriptionsForChassisResult,
            ): RelatedSubscriptionsForChassisResponse => {
                const relatedSubscriptionResultForSubscription =
                    result.subscriptions.page[0] || [];

                const relatedSubscriptions =
                    relatedSubscriptionResultForSubscription
                        .inUseBySubscriptions.page || [];
                const pageInfo =
                    relatedSubscriptionResultForSubscription
                        .inUseBySubscriptions.pageInfo || {};

                return {
                    relatedSubscriptions,
                    pageInfo,
                };
            },
        }),
    }),
});

export const { useGetRelatedSubscriptionsForChassisQuery } =
    relatedSubscriptionsForChassisApi;
