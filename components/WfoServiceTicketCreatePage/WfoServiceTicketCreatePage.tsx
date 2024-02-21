import React, { useCallback } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiPanel, EuiSpacer, EuiTitle } from '@elastic/eui';

import { CreateServiceTicketForm } from '@/components/WfoForms/CreateServiceTicketForm';
import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useCreateServiceTicket } from '@/hooks/modifyResourceHooks';
import { CreateServiceTicketPayload, ServiceTicketUserInput } from '@/types';

export const WfoServiceTicketCreatePage = () => {
    const t = useTranslations('cim.serviceTickets');
    const { mutate } = useCreateServiceTicket();
    const router = useRouter();

    const handleSubmit = useCallback(
        async (userInputs: ServiceTicketUserInput) => {
            const ticket: CreateServiceTicketPayload = {
                ims_pw_id: userInputs.ims_ticket.name,
                jira_ticket_id: userInputs.jira_ticket.ticket_id,
                title_nl: userInputs.jira_ticket.summary,
                type: userInputs.ticket_type,
            };
            mutate(ticket);
        },
        [mutate],
    );
    const handleCancel = () => router.replace(PATH_SERVICE_TICKETS);

    return (
        <>
            <EuiSpacer size="s" />
            <EuiTitle size="l">
                <h1> {t('newServiceTicket')}</h1>
            </EuiTitle>
            <EuiSpacer />
            <EuiPanel>
                <CreateServiceTicketForm
                    formKey="create_ticket_form"
                    handleSubmit={handleSubmit}
                    handleCancel={handleCancel}
                />
            </EuiPanel>
        </>
    );
};
