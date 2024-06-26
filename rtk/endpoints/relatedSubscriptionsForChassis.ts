import {
    BaseGraphQlResult,
    GraphQlResultPage,
    GraphQlSinglePage,
    GraphqlFilter,
    GraphqlQueryVariables,
    ProductDefinition,
    Subscription,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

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

// Todo move to types.ts
export type RelatedSubscriptionForChassis = Pick<
    Subscription,
    'subscriptionId' | 'description' | 'note'
> & {
    product: Pick<ProductDefinition, 'tag' | 'productType'>;
};

// Todo move to types.ts
type RelatedSubscriptionsForChassisResult = {
    subscriptions: GraphQlSinglePage<
        Pick<Subscription, 'subscriptionId'> & {
            inUseBySubscriptions: GraphQlResultPage<RelatedSubscriptionForChassis>;
        }
    >;
};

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
