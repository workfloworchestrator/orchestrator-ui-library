import React, { useCallback } from 'react';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useRouter } from 'next/router';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiPageHeader,
    EuiSpacer,
} from '@elastic/eui';
import {
    ToastTypes,
    snakeToHuman,
    upperCaseFirstChar,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SendEmailsForm } from '@/components/WfoForms/SendEmailsForm';
import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useSendEmailMutation } from '@/rtk/endpoints/ticketDetail';
import { EmailServiceTicketPayload, EmailType } from '@/types';

export const WfoServiceTicketNewEmailPage = () => {
    const t = useTranslations('cim.serviceTickets.toasts');
    const { showToastMessage } = useShowToastMessage();
    const { serviceTicketId, newEmailType } = useParams<{
        serviceTicketId: string;
        newEmailType: EmailType;
    }>();
    const router = useRouter();
    const [sendEmail] = useSendEmailMutation();

    const handleSubmit = useCallback(
        async (userInputs: EmailServiceTicketPayload) => {
            const payload = {
                cim_ticket_id: serviceTicketId,
                title_nl: userInputs.title_nl,
                description_nl: userInputs.description_nl,
                title_en: userInputs.title_en,
                description_en: userInputs.description_en,
                mail_subject: userInputs.mail_subject,
                ...(userInputs.start_date && {
                    start_date: userInputs.start_date,
                }),
                ...(userInputs.end_date && { end_date: userInputs.end_date }),
            };
            sendEmail({ payload: payload, emailType: newEmailType })
                .unwrap()
                .then(() => {
                    showToastMessage(
                        ToastTypes.SUCCESS,
                        `${upperCaseFirstChar(snakeToHuman(newEmailType))} ${t('ticketFormSubmitted')}`,
                        t('success'),
                    );
                    router.push(`${PATH_SERVICE_TICKETS}/${serviceTicketId}`);
                })
                .catch(() => {
                    showToastMessage(
                        ToastTypes.ERROR,
                        `${upperCaseFirstChar(snakeToHuman(newEmailType))} ${t('ticketFormFailed')}`,
                        t('error'),
                    );
                });
        },
        //translations cause unnecessary rerender
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [sendEmail, serviceTicketId],
    );

    const handleCancel = () =>
        router.replace(PATH_SERVICE_TICKETS + '/' + serviceTicketId);

    return (
        <>
            <EuiSpacer />
            <EuiFlexGroup>
                <EuiFlexItem>
                    <EuiPageHeader
                        pageTitle={`Send new ${snakeToHuman(newEmailType)} e-mail`}
                    />
                    <SendEmailsForm
                        ticketId={serviceTicketId}
                        formKey={`${newEmailType}_ticket_form`}
                        handleSubmit={handleSubmit}
                        handleCancel={handleCancel}
                    />
                </EuiFlexItem>
            </EuiFlexGroup>
            <EuiSpacer size="m" />
        </>
    );
};
