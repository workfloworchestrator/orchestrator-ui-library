import {
    BaseQueryTypes,
    FetchFilter,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { filterDataByCriteria } from '@orchestrator-ui/orchestrator-ui-components';
import { FetchBaseQueryMeta } from '@reduxjs/toolkit/query';

import { CIM_TICKETS_ENDPOINT } from '@/constants-surf';
import { ApiName, CimCacheTags, ServiceTicketDefinition } from '@/types';

const ticketsApi = orchestratorApi
    .enhanceEndpoints({ addTagTypes: [CimCacheTags.serviceTickets] })
    .injectEndpoints({
        endpoints: (build) => ({
            getCimTickets: build.query<
                ServiceTicketDefinition[],
                { filters?: FetchFilter<ServiceTicketDefinition>[] }
            >({
                query: () => CIM_TICKETS_ENDPOINT,
                extraOptions: {
                    apiName: ApiName.CIM,
                    baseQueryType: BaseQueryTypes.fetch,
                },
                transformResponse: (
                    response: ServiceTicketDefinition[],
                    meta: NonNullable<unknown> | FetchBaseQueryMeta | undefined,
                    arg: { filters?: FetchFilter<ServiceTicketDefinition>[] },
                ):
                    | ServiceTicketDefinition[]
                    | Promise<ServiceTicketDefinition[]> => {
                    return arg.filters
                        ? filterDataByCriteria<ServiceTicketDefinition>(
                              response,
                              arg.filters,
                          )
                        : response;
                },
            }),
        }),
    });

export const { useGetCimTicketsQuery } = ticketsApi;
