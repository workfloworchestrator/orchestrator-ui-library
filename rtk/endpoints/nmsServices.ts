import {
    BaseGraphQlResult,
    GraphQlResultPage,
    GraphqlQueryVariables,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { FILTER_NON_TERMINATED_VALUE } from '@/components/SurfNms/constants';
import { NmsService, NmsServiceListItem } from '@/types';

export const subscriptions = `
query NmsServicesList(
    $first: Int!
    $after: Int!
    $sortBy: [GraphqlSort!]
    $query: String
    $filterBy: [GraphqlFilter!]
) {
    subscriptions(
        first: $first
        after: $after
        sortBy: $sortBy
        filterBy: $filterBy
        query: $query
    ) {
        page {
            subscriptionId
            startDate
            description
            note
            product {
                productType
            }
            customer {
                shortcode
            }
        }
        pageInfo {
            totalItems
            startCursor
            endCursor
        }
    }
}
`;

export type NmsServicesResponse = {
    subscriptions: NmsService[];
} & BaseGraphQlResult;

interface NmsServicesListResult<T = NmsService> {
    subscriptions: GraphQlResultPage<T>;
}

const servicesApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getServices: builder.query<
            NmsServicesResponse,
            GraphqlQueryVariables<NmsServiceListItem>
        >({
            query: (variables) => ({
                document: subscriptions,
                variables,
            }),
            transformResponse: (
                response: NmsServicesListResult,
            ): NmsServicesResponse => {
                const subscriptions = response.subscriptions.page || [];
                const pageInfo = response.subscriptions.pageInfo || {};

                return {
                    subscriptions,
                    pageInfo,
                };
            },
        }),
    }),
});

export const { useGetServicesQuery } = servicesApi;
