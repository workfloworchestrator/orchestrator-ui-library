import {
    BaseGraphQlResult,
    GraphqlFilter,
    Subscription,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    CustomerWithSubscriptions,
    SubscriptionsForCustomerResult,
} from '@/types';

export const subscriptionsForCustomerQuery = `
    query SubscriptionsForCustomerQuery($shortcode: String!, $numberOfSubscriptionsPerCustomer: Int!, $filterSubscriptionBy: [GraphqlFilter!]) {
        customers (filterBy: { field: "shortcode", value: $shortcode}) {
            page {
                customerId
                fullname
                shortcode
                subscriptions (first: $numberOfSubscriptionsPerCustomer, after: 0, filterBy: $filterSubscriptionBy) {
                    page {
                        subscriptionId
                        description
                        product {
                            name
                            productType
                            tag
                        }
                    }
                    pageInfo {
                        totalItems
                    }
                }
            }
        }
    }
`;

export type SubscriptionsForCustomerResponse = {
    customers: Array<CustomerWithSubscriptions & BaseGraphQlResult>;
};

export type SubscriptionsForCustomerQueryVariables = {
    shortcode: string;
    numberOfSubscriptionsPerCustomer: number;
    filterSubscriptionBy?: GraphqlFilter<Subscription>[];
};

const subscriptionsForCustomerApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getSubscriptionsForCustomer: builder.query<
            SubscriptionsForCustomerResponse,
            SubscriptionsForCustomerQueryVariables
        >({
            query: (variables) => ({
                document: subscriptionsForCustomerQuery,
                variables,
            }),
            transformResponse: ({
                customers,
            }: SubscriptionsForCustomerResult): SubscriptionsForCustomerResponse => ({
                customers: customers.page.map((customer) => ({
                    ...customer,
                    subscriptions: customer.subscriptions.page,
                    pageInfo: customer.subscriptions.pageInfo,
                })),
            }),
        }),
    }),
});

export const { useGetSubscriptionsForCustomerQuery } =
    subscriptionsForCustomerApi;
