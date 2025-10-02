import React, { useCallback } from 'react';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useRouter } from 'next/router';

import { EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import {
    ToastTypes,
    WfoContentHeader,
    snakeToHuman,
    upperCaseFirstChar,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SendMailUniform } from '@/components/SurfForms/SendMailUniform';
import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useSendEmailMutation } from '@/rtk/endpoints/ticketDetail';
import { EmailServiceTicketPayload, EmailType } from '@/types';

export const SurfServiceTicketNewEmailPage = () => {
    const t = useTranslations('cim.serviceTickets.toasts');
    const translate = useCallback((text: string) => t(text), [t]);
    const { showToastMessage } = useShowToastMessage();
    const { serviceTicketId, newEmailType } = useParams<{
        serviceTicketId: string;
        newEmailType: EmailType;
    }>();
    const router = useRouter();
    const [sendEmail] = useSendEmailMutation();

    const handleSubmit = useCallback(
        async (userInputs: object) => {
            const {
                title_en,
                title_nl,
                description_nl,
                description_en,
                mail_subject,
                end_date,
                start_date,
            } = userInputs as EmailServiceTicketPayload;

            const payload = {
                cim_ticket_id: serviceTicketId,
                title_nl,
                description_nl,
                title_en,
                description_en,
                mail_subject,
                ...(start_date && {
                    start_date: start_date,
                }),
                ...(end_date && { end_date: end_date }),
            };
            sendEmail({ payload: payload, emailType: newEmailType })
                .unwrap()
                .then(() => {
                    showToastMessage(
                        ToastTypes.SUCCESS,
                        `${upperCaseFirstChar(
                            snakeToHuman(newEmailType),
                        )} ${translate('ticketFormSubmitted')}`,
                        translate('success'),
                    );
                    router.push(`${PATH_SERVICE_TICKETS}/${serviceTicketId}`);
                })
                .catch(() => {
                    showToastMessage(
                        ToastTypes.ERROR,
                        `${upperCaseFirstChar(
                            snakeToHuman(newEmailType),
                        )} ${translate('ticketFormError')}`,
                        translate('error'),
                    );
                });
        },
        [
            newEmailType,
            router,
            sendEmail,
            serviceTicketId,
            showToastMessage,
            translate,
        ],
    );

    const handleCancel = () =>
        router.replace(PATH_SERVICE_TICKETS + '/' + serviceTicketId);

    return (
        <EuiFlexGroup>
            <EuiFlexItem>
                <WfoContentHeader
                    title={`Send new ${snakeToHuman(newEmailType)} e-mail`}
                />
                <SendMailUniform
                    ticketId={serviceTicketId}
                    formKey={`${newEmailType}_ticket_form`}
                    handleSubmit={handleSubmit}
                    handleCancel={handleCancel}
                />
            </EuiFlexItem>
        </EuiFlexGroup>
    );
};
