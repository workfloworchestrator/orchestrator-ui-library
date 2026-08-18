import {
    BaseGraphQlResult,
    BaseQueryTypes,
    CACHETAG_TYPE_LIST,
    GraphQlResultPage,
    GraphqlQueryVariables,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { CIM_TICKETS_ENDPOINT } from '@/constants-surf';
import {
    ApiName,
    CimCacheTags,
    CreateServiceTicketPayload,
    ServiceTicketDefinitionGraphQl,
    ServiceTicketListColumns,
} from '@/types';
import { getSurfCacheTag } from '@/utils/surfCacheTag';

export const serviceTicketListQuery = `
    query ServiceTicketListQuery(
        $first: Int!
        $after: Int!
        $sortBy: [GraphqlSort!]
        $filterBy: [GraphqlFilter!]
        $query: String
    ) {
      notifications(
            first: $first
            after: $after
            sortBy: $sortBy
            filterBy: $filterBy
            query: $query
       ) {
            page {
                id
                jiraTicketId
                priority
                openedBy
                processState
                startDate
                createDate
                lastUpdateTime
                endDate
                titleEn
                titleNl
                transitionAction
                ticket_type
            }
            pageInfo {
                endCursor
                filterFields
                hasNextPage
                hasPreviousPage
                startCursor
                totalItems
                sortFields
            }
        }
    }
`;

type ServiceTicketListResult<T = ServiceTicketListColumns> = {
    notifications: GraphQlResultPage<T>;
};

export type ServiceTicketListResponse = {
    serviceTickets: ServiceTicketListColumns[];
} & BaseGraphQlResult;

const ticketsApi = orchestratorApi
    .enhanceEndpoints({ addTagTypes: [CimCacheTags.serviceTickets] })
    .injectEndpoints({
        endpoints: (build) => ({
            getCimTicketsGraphQl: build.query<
                ServiceTicketListResponse,
                GraphqlQueryVariables<ServiceTicketListColumns>
            >({
                query: (variables) => ({
                    document: serviceTicketListQuery,
                    variables,
                }),
                transformResponse: (
                    response: ServiceTicketListResult,
                ): ServiceTicketListResponse => {
                    const serviceTickets = response.notifications.page;

                    return {
                        serviceTickets,
                        pageInfo: response.notifications?.pageInfo || {},
                    };
                },
                extraOptions: {
                    apiName: ApiName.GRAPHQL_CIM,
                    baseQueryType: BaseQueryTypes.graphql,
                },
                providesTags: getSurfCacheTag(
                    CimCacheTags.serviceTickets,
                    CACHETAG_TYPE_LIST,
                ),
            }),
            createTicket: build.mutation<
                ServiceTicketDefinitionGraphQl[],
                CreateServiceTicketPayload
            >({
                query: (payload: CreateServiceTicketPayload) => ({
                    url: `${CIM_TICKETS_ENDPOINT}`,
                    method: 'POST',
                    body: JSON.stringify(payload),
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }),
                extraOptions: {
                    apiName: ApiName.CIM,
                    baseQueryType: BaseQueryTypes.fetch,
                },
                invalidatesTags: () => [CimCacheTags.serviceTickets],
            }),
        }),
    });

export const { useCreateTicketMutation, useGetCimTicketsGraphQlQuery } =
    ticketsApi;
