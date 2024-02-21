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
    ToastTypes,
    UserInputFormWizard,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';
import {
    Form,
    FormNotCompleteResponse,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { SurfApiClientContext } from '@/contexts/SurfApiClientContext';

interface IProps {
    /* eslint-disable  @typescript-eslint/no-explicit-any */
    formKey: string;
    handleSubmit: (userInputs: any) => void;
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
    const { cimApiClient } = useContext(SurfApiClientContext);
    const { showToastMessage } = useShowToastMessage();

    const router = useRouter();

    const submitForm = useCallback(
        (userInputs: object[]) => {
            userInputs = [{ ticket_id: ticketId }, ...userInputs];
            return cimApiClient
                .cimStartForm(formKey, userInputs)
                .then((form) => {
                    handleSubmit(form);
                })
                .catch((e) => {
                    if (
                        e.response.status === 400 &&
                        [
                            'invalid statemachine transition',
                            'unfinished inform',
                        ].includes(e.response.data?.title.toLowerCase())
                    ) {
                        showToastMessage(
                            ToastTypes.ERROR,
                            e.response.data.detail,
                            t('error'),
                        );
                        return router.push(
                            `${PATH_SERVICE_TICKETS}/${ticketId}`,
                        );
                    } else if (e.response.status === 502) {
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
        [ticketId, cimApiClient, formKey, handleSubmit, router],
    );

    useEffect(() => {
        if (formKey) {
            const clientResultCallback = (json: FormNotCompleteResponse) => {
                setForm({
                    stepUserInput: json.form,
                    hasNext: json.hasNext ?? false,
                });
            };

            cimApiClient.catchErrorStatus<FormNotCompleteResponse>(
                submitForm([]),
                510,
                clientResultCallback,
            );
        }
    }, [cimApiClient, formKey, submitForm]);

    return (
        <div>
            {stepUserInput && (
                <UserInputFormWizard
                    stepUserInput={stepUserInput}
                    validSubmit={submitForm}
                    cancel={handleCancel}
                    hasNext={hasNext ?? false}
                    isTask={false}
                />
            )}
        </div>
    );
}
