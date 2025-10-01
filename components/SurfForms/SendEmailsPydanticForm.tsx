import React, { useCallback, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { PydanticFormApiProvider } from 'pydantic-forms';
import { PydanticForm } from 'pydantic-forms';

import {
    Footer,
    Header,
    HttpStatus,
    Row,
    ToastTypes,
    useShowToastMessage,
    useWfoPydanticFormConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useCimFormMutation } from '@/rtk/endpoints/forms';

type SendEmailsPydanticFormProps = {
    formKey: string;
    ticketId?: string;
    handleCancel?: () => void;
    handleSuccess?: (fieldVale: object) => void;
};

type OnSuccessCallbackWithResponse = {
    response: object;
    [key: string]: unknown;
};

export function SendEmailsPydanticForm({
    formKey,
    ticketId,
    handleCancel,
    handleSuccess,
}: SendEmailsPydanticFormProps) {
    const [cimForm] = useCimFormMutation();
    const { showToastMessage } = useShowToastMessage();
    const router = useRouter();
    const t = useTranslations('cim.serviceTickets.toasts');
    const {
        wfoComponentMatcherExtender,
        pydanticLabelProvider,
        customTranslations,
    } = useWfoPydanticFormConfig();
    const [isSuccess, setIsSuccess] = useState(false);

    const getCimFormProvider = useCallback(
        (): PydanticFormApiProvider =>
            async ({ requestBody = [], formKey }) => {
                if (ticketId)
                    requestBody = [{ ticket_id: ticketId }, ...requestBody];
                return cimForm({ formKey, userInputs: requestBody })
                    .unwrap()
                    .then((data) => {
                        return {
                            ...data,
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
                            router.push(`${PATH_SERVICE_TICKETS}/${ticketId}`);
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
        [cimForm, router, showToastMessage, t, ticketId],
    );

    const onCancel = () => {
        if (handleCancel) {
            handleCancel();
        } else if (ticketId) {
            router.push(`${PATH_SERVICE_TICKETS}/${ticketId}`);
        } else {
            router.push(PATH_SERVICE_TICKETS);
        }
    };

    const onSuccess = useCallback(
        (_: object, onSuccessCallback: object) => {
            if (!isSuccess) {
                setIsSuccess(true);
                const cimOnSuccessCallback =
                    onSuccessCallback as OnSuccessCallbackWithResponse;
                handleSuccess?.(cimOnSuccessCallback.response);
            }
            if (ticketId) {
                router.replace(`${PATH_SERVICE_TICKETS}/${ticketId}`);
            } else {
                router.replace(PATH_SERVICE_TICKETS);
            }
        },
        [handleSuccess, isSuccess, router, ticketId],
    );

    return (
        <PydanticForm
            formKey={formKey}
            onCancel={onCancel}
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
