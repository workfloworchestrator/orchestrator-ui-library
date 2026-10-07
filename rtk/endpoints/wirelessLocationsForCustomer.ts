import {
    Customer,
    GraphQlSinglePage,
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WirelessLocationSummary } from '@/types';

export type WirelessLocationsForCustomerResult = {
    customers: GraphQlSinglePage<{
        customerId: Customer['customerId'];
        subscriptions: GraphQlSinglePage<WirelessLocationSummary>;
    }>;
};

export type WirelessLocationsForCustomerResponse = {
    customerId: string;
    locations: WirelessLocationSummary[];
};

export type WirelessLocationsForCustomerQueryVariables = {
    customerId: string;
};

// Filtering on the product NAME ("SURFwireless"), not the tag ("Wireless"): the backend's product
// filter is an exact match on ProductTable.name.
export const wirelessLocationsForCustomerQuery = `
query WirelessLocationsForCustomerQuery($customerId: String!) {
    customers(filterBy: {field: "customerId", value: $customerId}) {
        page {
            customerId
            subscriptions(first: ${NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS}, after: 0, filterBy: [{field: "product", value: "SURFwireless"}, {field: "status", value: "active"}], sortBy: [{field: "description", order: ASC}]) {
                page {
                    subscriptionId
                    description
                    insync
                    ... on SurfWirelessSubscription {
                        wifiLocation {
                            locationName
                            apVendorName
                            managed
                            jiraLocationId
                        }
                    }
                }
            }
        }
    }
}
`;

const wirelessLocationsForCustomerApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getWirelessLocationsForCustomer: build.query<
            WirelessLocationsForCustomerResponse,
            WirelessLocationsForCustomerQueryVariables
        >({
            query: (variables) => ({
                document: wirelessLocationsForCustomerQuery,
                variables,
            }),
            transformResponse: (
                response: WirelessLocationsForCustomerResult,
            ): WirelessLocationsForCustomerResponse => {
                // Filtering on customerId yields at most one customer, but an unknown id yields none.
                const customer = response.customers.page.at(0);
                return {
                    customerId: customer?.customerId ?? '',
                    locations: customer?.subscriptions.page ?? [],
                };
            },
        }),
    }),
});

export const { useGetWirelessLocationsForCustomerQuery } =
    wirelessLocationsForCustomerApi;
