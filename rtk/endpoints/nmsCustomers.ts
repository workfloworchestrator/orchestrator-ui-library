import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NMS_CUSTOMERS_PATH } from '@/constants-surf';
import { ApiName, NmsCustomer } from '@/types';

const nmsCustomersApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        activeCustomers: builder.query<NmsCustomer[], void>({
            query: () => ({
                url: NMS_CUSTOMERS_PATH,
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            }),
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
                apiName: ApiName.NMS,
            },
            transformResponse: (response: NmsCustomer[]): NmsCustomer[] =>
                response.filter((customer) => {
                    return customer.hasActiveSubscriptions;
                }),
        }),
    }),
});

export const { useActiveCustomersQuery } = nmsCustomersApi;
