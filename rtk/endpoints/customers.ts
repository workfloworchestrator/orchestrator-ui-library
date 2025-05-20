import {
    Customer,
    CustomersResult,
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
} from '@orchestrator-ui/orchestrator-ui-components';
import { orchestratorApi } from '@orchestrator-ui/orchestrator-ui-components';

const customersWithSubscriptionsQuery = `query Customers {
  customers(first: ${NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS}, after: 0, filterBy: [{field: "hasSubscriptions", value: "active"}]) {
    page {
      customerId
      fullname
      shortcode
    }
  }
}`;

const customersApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getCustomersWithSubscriptions: build.query<Customer[], void>({
            query: () => ({ document: customersWithSubscriptionsQuery }),
            transformResponse: (response: CustomersResult): Customer[] =>
                response?.customers?.page || [],
        }),
    }),
});

export const { useGetCustomersWithSubscriptionsQuery } = customersApi;
