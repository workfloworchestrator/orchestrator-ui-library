import React, { useCallback, useMemo, useState } from 'react';

import { useRouter } from 'next/router';
import { PydanticForm } from 'pydantic-forms';
import { PydanticFormApiProvider } from 'pydantic-forms';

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
import { ServiceTicketType, ServiceTicketUserInput } from '@/types';

type CreateServiceTicketFormProps = {
    formKey: string;
    handleCreateTicket: (userInputs: ServiceTicketUserInput) => Promise<void>;
    handleCancel?: () => void;
};

type OnSuccessCallbackWithResponse = {
    response: object;
    [key: string]: unknown;
};

export function CreateServiceTicketPydanticForm({
    formKey,
    handleCreateTicket,
    handleCancel,
}: CreateServiceTicketFormProps) {
    const [cimForm] = useCimFormMutation();
    const { showToastMessage } = useShowToastMessage();
    const router = useRouter();

    const {
        wfoComponentMatcherExtender,
        pydanticLabelProvider,
        customTranslations,
    } = useWfoPydanticFormConfig();

    const [isSuccess, setIsSuccess] = useState(false);

    const { cimTicketType } = router.query as {
        cimTicketType: ServiceTicketType;
    };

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
                            ...data,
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

    const onCancel = () => {
        if (handleCancel) {
            handleCancel();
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
                handleCreateTicket(
                    cimOnSuccessCallback.response as ServiceTicketUserInput,
                );
            }
            router.replace(PATH_SERVICE_TICKETS);
        },
        [handleCreateTicket, isSuccess, router],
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
