import {
    BaseGraphQlResult,
    GraphQlResultPage,
    GraphqlQueryVariables,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsService, NmsServiceListItem } from '@/types';

export const subscriptions = `
query NmsServicesList(
    $first: Int!
    $after: Int!
    $sortBy: [GraphqlSort!]
    $filterBy: [GraphqlFilter!]
    $query: String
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

interface NmsServicesListItemResult<T = NmsService> {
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
                response: NmsServicesListItemResult,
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
