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

// Todo: query for https://github.com/workfloworchestrator/orchestrator-ui-library/issues/1168
// query RelatedSubscriptions($subscriptionId: String!, $first: Int!, $after: Int!, $sortBy: [GraphqlSort!], $terminatedSubscriptionFilter: [GraphqlFilter!]) {
//   subscriptions(filterBy: {value: $subscriptionId, field: "subscriptionId"}) {
//     page {
//       subscriptionId
//       inUseBySubscriptions(
//         first: $first
//         after: $after
//         sortBy: $sortBy
//         filterBy: $terminatedSubscriptionFilter
//       ) {
//         page {
//           subscriptionId
//           customer {
//             customerId
//             fullname
//             shortcode
//           }
//           customerId
//           description
//           note
//           product {
//             tag
//             type
//           }
//         }
//         pageInfo {
//           endCursor
//           hasNextPage
//           hasPreviousPage
//           startCursor
//           totalItems
//           sortFields
//           filterFields
//         }
//       }
//     }
//   }
// }

export const relatedSubscriptionsForChassisQuery = `
query RelatedSubscriptions($subscriptionId: String!, $first: Int!, $after: Int!, $sortBy: [GraphqlSort!], $terminatedSubscriptionFilter: [GraphqlFilter!]) {
    subscriptions(filterBy: {value: $subscriptionId, field: "subscriptionId"}) {
        page {
            subscriptionId
            inUseBySubscriptions(
                first: $first
                after: $after
                sortBy: $sortBy
                filterBy: $terminatedSubscriptionFilter
            ) {
            page {
                subscriptionId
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

export type RelatedSubscriptionsForChassisResponse = {
    relatedSubscriptions: RelatedSubscriptionForChassis[];
} & BaseGraphQlResult;

type RelatedSubscriptionsForChassisVariables =
    GraphqlQueryVariables<RelatedSubscriptionForChassis> &
        Pick<Subscription, 'subscriptionId'> & {
            terminatedSubscriptionFilter?: GraphqlFilter<RelatedSubscriptionForChassis>;
        };

const relatedSubscriptionsForChassisApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getRelatedSubscriptionsForChassis: build.query<
            RelatedSubscriptionsForChassisResponse,
            RelatedSubscriptionsForChassisVariables
        >({
            query: (variables) => ({
                document: relatedSubscriptionsForChassisQuery,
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
