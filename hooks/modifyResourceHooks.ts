import { useContext } from 'react';
import { useMutation, useQueryClient } from 'react-query';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import {
    ToastTypes,
    snakeToHuman,
    snakeToKebab,
    upperCaseFirstChar,
    useShowToastMessage,
    useWfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    CIM_ACCEPT_IMPACT_ENDPOINT,
    CIM_PATCH_IMPACT_OVERRIDE_ENDPOINT,
    CIM_TICKETS_ENDPOINT,
    PATH_SERVICE_TICKETS,
} from '@/constants-surf';
import { SurfConfigContext } from '@/contexts/SurfConfigContext';
import {
    CreateServiceTicketPayload,
    EmailServiceTicketPayload,
    EmailType,
    Impact,
    ServiceTicketWithDetails,
} from '@/types';

export interface PatchImpactOverridePayload {
    impact_override: Impact;
    serviceTicket: ServiceTicketWithDetails;
    index: number;
}

export interface AcceptImpactPayload {
    serviceTicketId: string;
}

const useCimSettings = () => {
    const queryClient = useQueryClient();
    const { session } = useWfoSession();
    const { cimApiBaseUrl } = useContext(SurfConfigContext);

    let requestHeaders = {};
    if (session) {
        const { accessToken } = session;
        requestHeaders = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
        };
    } else {
        requestHeaders = {
            'Content-Type': 'application/json',
        };
    }

    return {
        queryClient,
        cimApiBaseUrl,
        requestHeaders,
    };
};

export const usePatchImpactedObject = (serviceTicketId: string) => {
    const { queryClient, cimApiBaseUrl, requestHeaders } = useCimSettings();
    let updatedServiceTicket: ServiceTicketWithDetails;

    const mutate = async ({
        impact_override,
        index,
        serviceTicket,
    }: PatchImpactOverridePayload) => {
        updatedServiceTicket = serviceTicket;
        updatedServiceTicket.impacted_objects[index].impact_override =
            impact_override;

        const data = {
            impact_override: impact_override,
        };

        const response = await fetch(
            cimApiBaseUrl +
                CIM_PATCH_IMPACT_OVERRIDE_ENDPOINT +
                '/' +
                serviceTicket._id +
                '/' +
                index,
            {
                method: 'PATCH',
                body: JSON.stringify(data),
                headers: {
                    ...requestHeaders,
                },
            },
        );
        return await response.json();
    };

    return useMutation(mutate, {
        onSuccess: () => {
            queryClient.setQueryData(
                ['serviceTickets', serviceTicketId],
                updatedServiceTicket,
            );
        },
        onError: () => {
            queryClient.invalidateQueries(['serviceTickets', serviceTicketId]);
        },
    });
};

export const useAcceptImpact = () => {
    const { queryClient, cimApiBaseUrl, requestHeaders } = useCimSettings();

    let serviceTicketId = '';
    const mutate = async (payload: AcceptImpactPayload) => {
        serviceTicketId = payload.serviceTicketId;

        const data = {};

        const response = await fetch(
            `${cimApiBaseUrl}${CIM_TICKETS_ENDPOINT}/${serviceTicketId}${CIM_ACCEPT_IMPACT_ENDPOINT}`,
            {
                method: 'POST',
                body: JSON.stringify(data),
                headers: {
                    ...requestHeaders,
                },
            },
        );
        return await response.json();
    };

    return useMutation(mutate, {
        onMutate: () => {
            queryClient.setQueryData(['serviceTickets', serviceTicketId], null); // Set loading state of the button
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['serviceTickets', serviceTicketId]);
            queryClient.invalidateQueries(['serviceTickets']);
        },
    });
};

export const useCreateServiceTicket = () => {
    const { cimApiBaseUrl, requestHeaders, queryClient } = useCimSettings();
    const { showToastMessage } = useShowToastMessage();
    const t = useTranslations('cim.serviceTickets.toasts');
    const router = useRouter();

    const mutate = async (payload: CreateServiceTicketPayload) => {
        const response = await fetch(
            `${cimApiBaseUrl}${CIM_TICKETS_ENDPOINT}`,
            {
                method: 'POST',
                body: JSON.stringify(payload),
                headers: {
                    ...requestHeaders,
                },
            },
        );
        if (!response.ok) {
            showToastMessage(ToastTypes.ERROR, t('failedToCreate'), t('error'));
        } else {
            showToastMessage(
                ToastTypes.SUCCESS,
                t('successfullyCreated'),
                t('success'),
            );
        }

        return await response.json();
    };

    return useMutation(mutate, {
        onSuccess: () => {
            queryClient.invalidateQueries(['serviceTickets']);
            router.push(PATH_SERVICE_TICKETS);
        },
    });
};

export const useCimRestartOpenRelate = () => {
    const { cimApiBaseUrl, requestHeaders, queryClient } = useCimSettings();
    const { showToastMessage } = useShowToastMessage();
    const t = useTranslations('cim.serviceTickets.toasts');

    const mutate = async (serviceTicketId: string) => {
        const response = await fetch(
            `${cimApiBaseUrl}${CIM_TICKETS_ENDPOINT}/${serviceTicketId}/restart-open-relate-job`,
            {
                method: 'POST',
                headers: {
                    ...requestHeaders,
                },
            },
        );

        const data = await response.json();

        if (!response.ok) {
            showToastMessage(
                ToastTypes.ERROR,
                t('openRelateFailed'),
                t('error'),
            );
            await queryClient.invalidateQueries([
                'serviceTickets',
                serviceTicketId,
            ]);
        } else {
            showToastMessage(
                ToastTypes.SUCCESS,
                t('openRelateSuccess'),
                t('success'),
            );
            queryClient.setQueryData(['serviceTickets', serviceTicketId], data);
        }
        return data;
    };

    return useMutation(mutate);
};

export const useSendEmail = (emailType: EmailType) => {
    const { cimApiBaseUrl, requestHeaders, queryClient } = useCimSettings();
    const { showToastMessage } = useShowToastMessage();
    const t = useTranslations('cim.serviceTickets.toasts');
    const router = useRouter();

    const mutate = async (payload: EmailServiceTicketPayload) => {
        const response = await fetch(
            `${cimApiBaseUrl}${CIM_TICKETS_ENDPOINT}/${payload.cim_ticket_id}/${snakeToKebab(emailType)}`,
            {
                method: 'POST',
                body: JSON.stringify(payload),
                headers: {
                    ...requestHeaders,
                },
            },
        );
        if (!response.ok) {
            showToastMessage(
                ToastTypes.ERROR,
                `${upperCaseFirstChar(snakeToHuman(emailType))} ${t('ticketFormFailed')}`,
                t('error'),
            );
        } else {
            showToastMessage(
                ToastTypes.SUCCESS,
                `${upperCaseFirstChar(snakeToHuman(emailType))} ${t('ticketFormSubmitted')}`,
                t('success'),
            );
        }

        return await response.json();
    };

    return useMutation(mutate, {
        onSuccess: () => {
            queryClient.invalidateQueries(['serviceTickets']);
            router.push(PATH_SERVICE_TICKETS);
        },
    });
};
