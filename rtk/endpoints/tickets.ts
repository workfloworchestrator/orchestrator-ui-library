import {
    GraphqlFilter,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { filterDataByCriteria } from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketDefinition } from '@/types';

const ticketsApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getCimTickets: build.query<
            ServiceTicketDefinition[],
            { filters: GraphqlFilter<ServiceTicketDefinition>[] }
        >({
            query: () => '/tickets',
            extraOptions: {
                customBaseQueryType: 'cim',
            },
            transformResponse: (
                response: ServiceTicketDefinition[],
                _,
                filters: GraphqlFilter<ServiceTicketDefinition>[],
            ): ServiceTicketDefinition[] => {
                const filteredData =
                    filterDataByCriteria<ServiceTicketDefinition>(
                        response,
                        filters,
                    );
                return filters ? filteredData : response;
            },
        }),
    }),
});

export const { useGetCimTicketsQuery } = ticketsApi;
