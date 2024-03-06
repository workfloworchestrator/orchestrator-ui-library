import {
    GraphqlFilter,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { filterDataByCriteria } from '@orchestrator-ui/orchestrator-ui-components';
import { FetchBaseQueryMeta } from '@reduxjs/toolkit/query';

import { CustomBaseQueryType, ServiceTicketDefinition } from '@/types';

const ticketsApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getCimTickets: build.query<
            ServiceTicketDefinition[],
            { filters?: GraphqlFilter<ServiceTicketDefinition>[] }
        >({
            query: () => '/tickets',
            extraOptions: {
                customBaseQueryType: CustomBaseQueryType.CIM_FETCH,
            },
            transformResponse: (
                response: ServiceTicketDefinition[],
                meta: NonNullable<unknown> | FetchBaseQueryMeta | undefined,
                arg: { filters?: GraphqlFilter<ServiceTicketDefinition>[] },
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
