/*
 * Copyright 2019-2024 SURF.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *         http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 */
import React, { useCallback, useContext, useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import {
    Form,
    FormNotCompleteResponse,
    HttpStatus,
    ToastTypes,
    UserInputFormWizard,
    UserInputFormWizardDeprecated,
    handlePromiseErrorWithCallback,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { SurfApiClientContext } from '@/contexts/SurfApiClientContext';
import { useCimFormMutation } from '@/rtk/endpoints/forms';
import { EmailServiceTicketPayload } from '@/types';

interface IProps {
    formKey: string;
    handleSubmit: (userInputs: EmailServiceTicketPayload) => void;
    handleCancel?: () => void;
    ticketId?: string;
}

export function SendEmailsForm({
    formKey,
    handleSubmit,
    handleCancel,
    ticketId,
}: IProps) {
    const t = useTranslations('cim.serviceTickets.toasts');
    const [form, setForm] = useState<Form>({});
    const { stepUserInput, hasNext } = form;
    // const { cimApiClient } = useContext(SurfApiClientContext);
    const [cimForm] = useCimFormMutation();

    const { showToastMessage } = useShowToastMessage();

    const router = useRouter();

    const stepSubmit = useCallback(
        (userInputs: object[]) => {
            userInputs = [{ ticket_id: ticketId }, ...userInputs];
            return cimForm({ formKey, userInputs })
                .unwrap()
                .then((form) => {
                    handleSubmit(form);
                })
                .catch((e) => {
                    if (
                        e.status === 400 &&
                        [
                            'invalid statemachine transition',
                            'unfinished inform',
                        ].includes(e.data?.title.toLowerCase())
                    ) {
                        showToastMessage(
                            ToastTypes.ERROR,
                            e.data.detail,
                            t('error'),
                        );
                        return router.push(
                            `${PATH_SERVICE_TICKETS}/${ticketId}`,
                        );
                    } else if (e.status === 502) {
                        showToastMessage(
                            ToastTypes.ERROR,
                            t('backendProblem'),
                            t('error'),
                        );
                        return router.push(`${PATH_SERVICE_TICKETS}`);
                    }
                    throw e;
                });
        },
        //eslint-disable-next-line react-hooks/exhaustive-deps
        [ticketId, cimForm, formKey, handleSubmit, router],
    );

    const setFormCallback = (json: FormNotCompleteResponse) => {
        setForm({
            stepUserInput: json.form,
            hasNext: json.hasNext ?? false,
        });
    };

    useEffect(() => {
        if (!stepUserInput) {
            handlePromiseErrorWithCallback<FormNotCompleteResponse>(
                stepSubmit([]),
                HttpStatus.FormNotComplete,
                setFormCallback,
            );
        }
    }, [formKey, stepUserInput, stepSubmit]);

    return (
        <div>
            {stepUserInput && (
                <UserInputFormWizard
                    stepUserInput={stepUserInput}
                    stepSubmit={stepSubmit}
                    cancel={handleCancel}
                    hasNext={hasNext ?? false}
                    isTask={false}
                />
            )}
        </div>
    );
}
