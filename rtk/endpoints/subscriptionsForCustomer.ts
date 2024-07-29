import {
    BaseGraphQlResult,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    CustomerWithSubscriptions,
    SubscriptionsForCustomerResult,
} from '@/types';

export const subscriptionsForCustomerQuery = `
    query SubscriptionsForCustomerQuery($shortcode: String!, $numberOfSubscriptionsPerCustomer: Int!) {
        customers (filterBy: { field: "shortcode", value: $shortcode}) {
            pageInfo {
              totalItems
            }
            page {
                customerId
                fullname
                shortcode
                subscriptions (first: $numberOfSubscriptionsPerCustomer, after: 0) {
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

// todo move to types.ts

export type SubscriptionsForCustomerResponse = {
    customers: Array<CustomerWithSubscriptions & BaseGraphQlResult>;
};

export type SubscriptionsForCustomerQueryVariables = {
    shortcode: string;
    numberOfSubscriptionsPerCustomer: number;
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
            transformResponse: (
                response: SubscriptionsForCustomerResult,
            ): SubscriptionsForCustomerResponse => {
                const { customers } = response;

                return {
                    customers: customers.page.map((customer) => {
                        return {
                            customerId: customer.customerId,
                            fullname: customer.fullname,
                            shortcode: customer.shortcode,
                            subscriptions: customer.subscriptions.page,
                            pageInfo: customer.subscriptions.pageInfo,
                        };
                    }),
                };
            },
        }),
    }),
});

export const { useGetSubscriptionsForCustomerQuery } =
    subscriptionsForCustomerApi;
