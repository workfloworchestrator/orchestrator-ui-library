import React, { useCallback, useMemo } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { PydanticForm, PydanticFormSuccessResponse } from 'pydantic-forms';
import { PydanticFormApiProvider } from 'pydantic-forms';

import {
    Footer,
    HttpStatus,
    ToastTypes,
    useGetPydanticFormsConfig,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfFormHeader } from '@/components/SurfForms/SurfFormHeader';
import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useCreateTicketMutation } from '@/rtk';
import { useCimFormMutation } from '@/rtk/endpoints/forms';
import {
    CreateServiceTicketPayload,
    ServiceTicketType,
    ServiceTicketUserInput,
} from '@/types';

type CreateServiceTicketFormProps = {
    formKey: string;
    formId: string;
};

export function CreateServiceTicketPydanticForm({
    formKey,
    formId,
}: CreateServiceTicketFormProps) {
    const [cimForm] = useCimFormMutation();
    const { showToastMessage } = useShowToastMessage();
    const router = useRouter();

    const { cimTicketType } = router.query as {
        cimTicketType: ServiceTicketType;
    };

    const [createTicket] = useCreateTicketMutation();
    const t = useTranslations('cim.serviceTickets');
    const translate = useCallback((text: string) => t(text), [t]);

    const getInitialInput = useMemo(
        () => ({ cim_ticket_type: cimTicketType }),
        [cimTicketType],
    );
    const getCimFormProvider = useCallback(
        (): PydanticFormApiProvider =>
            async ({ requestBody = [], formKey }) => {
                requestBody = [getInitialInput, ...requestBody];

                return cimForm({ formKey, userInputs: requestBody })
                    .unwrap()
                    .then((data) => {
                        return {
                            data,
                            status: HttpStatus.Ok,
                        };
                    })
                    .catch((error) => {
                        if (error.status === HttpStatus.BadGateway) {
                            showToastMessage(
                                ToastTypes.ERROR,
                                'Backend service is currently unavailable.',
                                'Error',
                            );
                            router.push(PATH_SERVICE_TICKETS);
                            return {};
                        } else if (
                            error.status === HttpStatus.FormNotComplete
                        ) {
                            return error.data;
                        } else if (error.status === HttpStatus.BadRequest) {
                            return {
                                ...error.data,
                                status: error.status,
                            };
                        }
                        throw error;
                    });
            },
        [cimForm, getInitialInput, router, showToastMessage],
    );

    const config = useGetPydanticFormsConfig(getCimFormProvider, Footer);

    const onSuccess = useCallback(
        (_: object, onSuccessCallback: PydanticFormSuccessResponse) => {
            const onSuccessData =
                onSuccessCallback.data as ServiceTicketUserInput;

            const ticket: CreateServiceTicketPayload = {
                ims_pw_id: onSuccessData.ims_ticket.name ?? null,
                jira_ticket_id: onSuccessData.jira_ticket.ticket_id,
                title_nl: onSuccessData.jira_ticket.summary,
                type: onSuccessData.ticket_type,
                product_type_selection:
                    onSuccessData.product_type_selection ?? null,
                impacted_product_tags:
                    onSuccessData.impacted_product_tags ?? null,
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
            router.replace(PATH_SERVICE_TICKETS);
        },
        [createTicket, router, showToastMessage, translate],
    );

    const handleCancel = () => router.replace(PATH_SERVICE_TICKETS);

    return (
        <>
            <SurfFormHeader subtitleKey="openServiceTicket" />
            <PydanticForm
                formKey={formKey}
                formId={formId}
                onCancel={handleCancel}
                onSuccess={onSuccess}
                config={config}
            />
        </>
    );
}
