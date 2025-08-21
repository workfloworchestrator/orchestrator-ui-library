import React, { useCallback } from 'react';

import { capitalize } from 'lodash';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiPanel } from '@elastic/eui';
import {
    ToastTypes,
    WfoContentHeader,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { CreateServiceTicketPydanticForm } from '@/components/SurfForms/CreateServiceTicketPydanticForm';
import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useCreateTicketMutation } from '@/rtk';
import {
    CreateServiceTicketPayload,
    ServiceTicketType,
    ServiceTicketUserInput,
} from '@/types';

export const SurfServiceTicketCreatePage = () => {
    const t = useTranslations('cim.serviceTickets');
    const translate = useCallback((text: string) => t(text), [t]);
    const { showToastMessage } = useShowToastMessage();
    const [createTicket] = useCreateTicketMutation();
    const router = useRouter();
    const { cimTicketType } = router.query as {
        cimTicketType: ServiceTicketType;
    };

    const handleCreateTicket = useCallback(
        async (userInputs: ServiceTicketUserInput) => {
            const ticket: CreateServiceTicketPayload = {
                ims_pw_id: userInputs.ims_ticket.name ?? null,
                jira_ticket_id: userInputs.jira_ticket.ticket_id,
                title_nl: userInputs.jira_ticket.summary,
                type: userInputs.ticket_type,
            };
            createTicket(ticket)
                .unwrap()
                .then(() => {
                    showToastMessage(
                        ToastTypes.SUCCESS,
                        translate('toasts.successfullyCreated'),
                        translate('toasts.success'),
                    );
                    router.replace(PATH_SERVICE_TICKETS);
                })
                .catch(() => {
                    showToastMessage(
                        ToastTypes.ERROR,
                        translate('toasts.failedToCreate'),
                        translate('toasts.error'),
                    );
                });
        },
        [createTicket, router, showToastMessage, translate],
    );
    const handleCancel = () => router.replace(PATH_SERVICE_TICKETS);

    return (
        <>
            <WfoContentHeader
                title={`${t('newServiceTicket')} - ${capitalize(cimTicketType)}`}
            />

            <EuiPanel>
                <CreateServiceTicketPydanticForm
                    formKey="create_ticket_form"
                    handleCreateTicket={handleCreateTicket}
                    handleCancel={handleCancel}
                />
            </EuiPanel>
        </>
    );
};
