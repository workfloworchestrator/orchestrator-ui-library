import {
    BaseQueryTypes,
    orchestratorApi,
    parseDate,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    CIM_ABORT_TICKET_ENDPOINT,
    CIM_ACCEPT_IMPACT_ENDPOINT,
    CIM_CLOSE_WITHOUT_INFORM_ENDPOINT,
    CIM_PATCH_IMPACT_OVERRIDE_ENDPOINT,
    CIM_RESTART_OPEN_RELATE_ENDPOINT,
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
            acceptImpact: build.mutation<
                ServiceTicketWithDetails,
                { serviceTicketId: string }
            >({
                query: ({ serviceTicketId }) => ({
                    url: `${CIM_TICKETS_ENDPOINT}/${serviceTicketId}${CIM_ACCEPT_IMPACT_ENDPOINT}`,
                    method: 'POST',
                    body: JSON.stringify({}),
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }),
                extraOptions: {
                    apiName: ApiName.CIM,
                    baseQueryType: BaseQueryTypes.fetch,
                },
                invalidatesTags: (result, error, { serviceTicketId }) => [
                    {
                        type: CimCacheTags.serviceTickets,
                        id: serviceTicketId,
                    },
                ],
            }),
            restartOpenRelate: build.mutation<
                ServiceTicketWithDetails,
                { serviceTicketId: string }
            >({
                query: ({ serviceTicketId }) => ({
                    url: `${CIM_TICKETS_ENDPOINT}/${serviceTicketId}${CIM_RESTART_OPEN_RELATE_ENDPOINT}`,
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }),
                extraOptions: {
                    apiName: ApiName.CIM,
                    baseQueryType: BaseQueryTypes.fetch,
                },
                invalidatesTags: (result, error, { serviceTicketId }) => [
                    {
                        type: CimCacheTags.serviceTickets,
                        id: serviceTicketId,
                    },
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
            abortTicket: build.mutation<
                ServiceTicketWithDetails,
                { serviceTicketId: string }
            >({
                query: ({ serviceTicketId }) => ({
                    url: `${CIM_TICKETS_ENDPOINT}/${serviceTicketId}${CIM_ABORT_TICKET_ENDPOINT}`,
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }),
                extraOptions: {
                    apiName: ApiName.CIM,
                    baseQueryType: BaseQueryTypes.fetch,
                },
                invalidatesTags: (result, error, { serviceTicketId }) => [
                    {
                        type: CimCacheTags.serviceTickets,
                        id: serviceTicketId,
                    },
                ],
            }),
            closeTicketWithoutInform: build.mutation<
                ServiceTicketWithDetails,
                { serviceTicket: ServiceTicketWithDetails }
            >({
                query: ({ serviceTicket }) => ({
                    url: `${CIM_TICKETS_ENDPOINT}/${serviceTicket._id}${CIM_CLOSE_WITHOUT_INFORM_ENDPOINT}`,
                    method: 'POST',
                    body: JSON.stringify({
                        start_date:
                            parseDate(serviceTicket.start_date)?.getTime() ??
                            new Date().getTime(),
                        end_date:
                            parseDate(serviceTicket.end_date)?.getTime() ??
                            new Date().getTime(),
                        title_nl: serviceTicket.title_nl,
                        title_en: serviceTicket.title_en,
                        description_en:
                            'Service ticket closed without informing customers',
                        description_nl:
                            'Service ticket gesloten zonder klanten te informeren',
                        mail_subject: '',
                    }),
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }),
                extraOptions: {
                    apiName: ApiName.CIM,
                    baseQueryType: BaseQueryTypes.fetch,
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

export const {
    useGetTicketDetailQuery,
    useOverrideImpactMutation,
    useAbortTicketMutation,
    useCloseTicketWithoutInformMutation,
    useAcceptImpactMutation,
    useRestartOpenRelateMutation,
} = ticketDetailApi;
