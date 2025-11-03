import React, { useCallback } from 'react';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useRouter } from 'next/router';
import {
    PydanticFormApiProvider,
    PydanticFormSuccessResponse,
} from 'pydantic-forms';
import { PydanticForm } from 'pydantic-forms';

import {
    Footer,
    Header,
    HttpStatus,
    Row,
    ToastTypes,
    snakeToHuman,
    upperCaseFirstChar,
    useShowToastMessage,
    useWfoPydanticFormConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useCimFormMutation } from '@/rtk/endpoints/forms';
import { useSendEmailMutation } from '@/rtk/endpoints/ticketDetail';
import { EmailServiceTicketPayload, EmailType } from '@/types';

type SendEmailsPydanticFormProps = {
    formKey: string;
    formId: string;
};

export function SendEmailsPydanticForm({
    formKey,
    formId,
}: SendEmailsPydanticFormProps) {
    const [cimForm] = useCimFormMutation();
    const { showToastMessage } = useShowToastMessage();
    const router = useRouter();
    const t = useTranslations('cim.serviceTickets.toasts');
    const translate = useCallback((text: string) => t(text), [t]);
    const {
        wfoComponentMatcherExtender,
        pydanticLabelProvider,
        customTranslations,
    } = useWfoPydanticFormConfig();

    const [sendEmail] = useSendEmailMutation();

    const { serviceTicketId, newEmailType } = useParams<{
        serviceTicketId: string;
        newEmailType: EmailType;
    }>();

    const getCimFormProvider = useCallback(
        (): PydanticFormApiProvider =>
            async ({ requestBody = [], formKey }) => {
                if (serviceTicketId)
                    requestBody = [
                        { ticket_id: serviceTicketId },
                        ...requestBody,
                    ];
                return cimForm({ formKey, userInputs: requestBody })
                    .unwrap()
                    .then((data) => {
                        return {
                            data,
                            status: HttpStatus.Ok,
                        };
                    })
                    .catch((error) => {
                        if (
                            error.status === HttpStatus.BadRequest &&
                            [
                                'invalid statemachine transition',
                                'unfinished inform',
                            ].includes(error.data?.title?.toLowerCase())
                        ) {
                            showToastMessage(
                                ToastTypes.ERROR,
                                error.data.detail,
                                t('error'),
                            );
                            router.push(
                                `${PATH_SERVICE_TICKETS}/${serviceTicketId}`,
                            );
                            return {};
                        } else if (error.status === HttpStatus.BadGateway) {
                            showToastMessage(
                                ToastTypes.ERROR,
                                t('backendProblem'),
                                t('error'),
                            );
                            router.push(PATH_SERVICE_TICKETS);
                            return {};
                        } else if (
                            error.status === HttpStatus.FormNotComplete ||
                            error.status === HttpStatus.BadRequest
                        ) {
                            // PydanticForm expects the INCOMPLETE response for rendering
                            return error.data;
                        }
                        throw error;
                    });
            },
        [cimForm, router, showToastMessage, t, serviceTicketId],
    );

    const handleCancel = () =>
        router.replace(PATH_SERVICE_TICKETS + '/' + serviceTicketId);

    const onSuccess = useCallback(
        (_: object, onSuccessCallback: PydanticFormSuccessResponse) => {
            const {
                title_en,
                title_nl,
                description_nl,
                description_en,
                mail_subject,
                end_date,
                start_date,
            } = onSuccessCallback.data as EmailServiceTicketPayload;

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

            if (serviceTicketId) {
                router.replace(`${PATH_SERVICE_TICKETS}/${serviceTicketId}`);
            } else {
                router.replace(PATH_SERVICE_TICKETS);
            }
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

    return (
        <PydanticForm
            formKey={formKey}
            formId={formId}
            onCancel={handleCancel}
            onSuccess={onSuccess}
            config={{
                apiProvider: getCimFormProvider(),
                footerRenderer: Footer,
                headerRenderer: Header,
                componentMatcherExtender: wfoComponentMatcherExtender,
                rowRenderer: Row,
                labelProvider: pydanticLabelProvider,
                customTranslations: customTranslations,
            }}
        />
    );
}
