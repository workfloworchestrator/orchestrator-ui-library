import {
    Customer,
    CustomersResult,
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

const wirelessCustomersQuery = `query WirelessCustomers {
  customers(first: ${NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS}, after: 0, filterBy: [{field: "hasWirelessSubscriptions", value: "active"}]) {
    page {
      customerId
      fullname
      shortcode
    }
  }
}`;

const wirelessCustomersApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getWirelessCustomers: build.query<Customer[], void>({
            query: () => ({ document: wirelessCustomersQuery }),
            transformResponse: (response: CustomersResult): Customer[] =>
                response?.customers?.page || [],
        }),
    }),
});

export const { useGetWirelessCustomersQuery } = wirelessCustomersApi;
