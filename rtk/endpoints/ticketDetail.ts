import {
    BaseQueryTypes,
    orchestratorApi,
    parseDate,
    snakeToKebab,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    CIM_ABORT_TICKET_ENDPOINT,
    CIM_ACCEPT_IMPACT_ENDPOINT,
    CIM_BULK_OVERRIDE_ENDPOINT,
    CIM_CLOSE_WITHOUT_INFORM_ENDPOINT,
    CIM_PATCH_IMPACT_OVERRIDE_ENDPOINT,
    CIM_RESTART_INFORM_ENDPOINT,
    CIM_RESTART_OPEN_RELATE_ENDPOINT,
    CIM_TICKETS_ENDPOINT,
} from '@/constants-surf';
import {
    ApiName,
    CimCacheTags,
    EmailServiceTicketPayload,
    EmailType,
    ServiceTicketWithDetails,
} from '@/types';
import { getSurfCacheTag } from '@/utils/surfCacheTag';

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
                providesTags: (result, error, queryArguments) => {
                    if (!error && result) {
                        return getSurfCacheTag(
                            CimCacheTags.serviceTickets,
                            queryArguments.serviceTicketId,
                        );
                    }
                    return [];
                },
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
            restartInform: build.mutation<
                ServiceTicketWithDetails,
                { serviceTicketId: string }
            >({
                query: ({ serviceTicketId }) => ({
                    url: `${CIM_TICKETS_ENDPOINT}/${serviceTicketId}${CIM_RESTART_INFORM_ENDPOINT}`,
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
            bulkOverrideImpact: build.mutation<
                ServiceTicketWithDetails,
                {
                    serviceTicketId: string;
                    subscriptionIds: Set<string>;
                    impactOverride: string;
                }
            >({
                query: ({
                    serviceTicketId,
                    subscriptionIds,
                    impactOverride,
                }) => ({
                    url: `${CIM_PATCH_IMPACT_OVERRIDE_ENDPOINT}/${serviceTicketId}${CIM_BULK_OVERRIDE_ENDPOINT}`,
                    method: 'PATCH',
                    body: JSON.stringify({
                        subscription_ids: Array.from(subscriptionIds),
                        impact_override: impactOverride,
                    }),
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
                invalidatesTags: (result, error, { serviceTicketId }) => [
                    {
                        type: CimCacheTags.serviceTickets,
                        id: serviceTicketId,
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
            sendEmail: build.mutation<
                ServiceTicketWithDetails,
                { payload: EmailServiceTicketPayload; emailType: EmailType }
            >({
                query: ({ payload, emailType }) => ({
                    url: `${CIM_TICKETS_ENDPOINT}/${
                        payload.cim_ticket_id
                    }/${snakeToKebab(emailType)}`,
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
                invalidatesTags: (result, error, { payload }) => [
                    {
                        type: CimCacheTags.serviceTickets,
                        id: payload.cim_ticket_id,
                    },
                ],
            }),
            deleteTicket: build.mutation<
                ServiceTicketWithDetails,
                { serviceTicketId: string }
            >({
                query: ({ serviceTicketId }) => ({
                    url: `${CIM_TICKETS_ENDPOINT}/${serviceTicketId}`,
                    method: 'DELETE',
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

export const {
    useGetTicketDetailQuery,
    useOverrideImpactMutation,
    useBulkOverrideImpactMutation,
    useAbortTicketMutation,
    useAcceptImpactMutation,
    useRestartOpenRelateMutation,
    useRestartInformMutation,
    useSendEmailMutation,
    useDeleteTicketMutation,
} = ticketDetailApi;
