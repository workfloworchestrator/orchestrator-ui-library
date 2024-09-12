import { orchestratorApi } from '@orchestrator-ui/orchestrator-ui-components';
import {
    Customer,
    GraphQlSinglePage,
    GraphqlFilter,
    Subscription,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SubscriptionWithCustomerDescriptions } from '@/types';

export type SubscriptionsForCustomerResult = {
    customers: GraphQlSinglePage<{
        customerId: Customer['customerId'];
        subscriptions: GraphQlSinglePage<SubscriptionWithCustomerDescriptions>;
    }>;
};

export type SubscriptionsForCustomerResponse = {
    customerId: string;
    subscriptions: SubscriptionWithCustomerDescriptions[];
};

export type SubscriptionsForCustomerQueryVariables = {
    shortcode: string;
    numberOfSubscriptionsPerCustomer: number;
    filterSubscriptionBy?: GraphqlFilter<Subscription>[];
};

export const subscriptionsForCustomerQuery = `
    query SubscriptionsForCustomerQuery($shortcode: String!, $numberOfSubscriptionsPerCustomer: Int!, $filterSubscriptionBy: [GraphqlFilter!]) {
        customers (filterBy: { field: "shortcode", value: $shortcode}) {
            page {
                customerId
                subscriptions (first: $numberOfSubscriptionsPerCustomer, after: 0, filterBy: $filterSubscriptionBy) {
                    page {
                        subscriptionId
                        description
                        product {
                            name
                            productType
                            tag
                        }
                        customerDescriptions {
                            description
                            customerId
                        }
                    }
                }
            }
        }
    }
`;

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
            transformResponse: (
                response: SubscriptionsForCustomerResult,
            ): SubscriptionsForCustomerResponse => {
                // Since we are using the shortcode as a filter the results will always be a single customer
                // due to how grahpql is setup we get a paged result back so we need to extract the customer
                const customer = response.customers.page[0];
                return {
                    customerId: customer.customerId,
                    subscriptions: customer.subscriptions.page,
                };
            },
        }),
    }),
});

export const { useGetSubscriptionsForCustomerQuery } =
    subscriptionsForCustomerApi;
