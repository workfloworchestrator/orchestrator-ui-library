import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    CIM_PATCH_IMPACT_OVERRIDE_ENDPOINT,
    CIM_TICKETS_ENDPOINT,
} from '@/constants-surf';
import { ApiName, CimCacheTags, ServiceTicketWithDetails } from '@/types';

const ticketDetailApi = orchestratorApi
    .enhanceEndpoints({ addTagTypes: [CimCacheTags.serviceTickets] })
    .injectEndpoints({
        endpoints: (build) => ({
            getTicketDetail: build.query<
                ServiceTicketWithDetails,
                { serviceTicketId: string }
            >({
                query: ({ serviceTicketId }) =>
                    CIM_TICKETS_ENDPOINT + '/' + serviceTicketId,
                extraOptions: {
                    apiName: ApiName.CIM,
                    baseQueryType: BaseQueryTypes.fetch,
                },
                providesTags: (result, error, { serviceTicketId }) => [
                    { type: CimCacheTags.serviceTickets, id: serviceTicketId },
                ],
            }),
            overrideImpact: build.mutation<
                ServiceTicketWithDetails,
                {
                    serviceTicket: ServiceTicketWithDetails;
                    impactOverride: string;
                    impactedObjectIndex: number;
                }
            >({
                query: ({
                    serviceTicket,
                    impactOverride,
                    impactedObjectIndex,
                }) => ({
                    url: `${CIM_PATCH_IMPACT_OVERRIDE_ENDPOINT}/${serviceTicket._id}/${impactedObjectIndex}`,
                    method: 'PATCH',
                    body: JSON.stringify({ impact_override: impactOverride }),
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }),
                extraOptions: {
                    apiName: ApiName.CIM,
                    baseQueryType: BaseQueryTypes.fetch,
                },
                transformResponse: (
                    response: ServiceTicketWithDetails,
                ): ServiceTicketWithDetails => {
                    return response;
                },
                invalidatesTags: (result, error, { serviceTicket }) => [
                    {
                        type: CimCacheTags.serviceTickets,
                        id: serviceTicket._id,
                    },
                ],
            }),
        }),
    });

export const { useGetTicketDetailQuery, useOverrideImpactMutation } =
    ticketDetailApi;
