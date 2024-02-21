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
import React, {useCallback, useContext, useEffect, useState} from 'react';

import {
    ToastTypes,
    UserInputFormWizard,
    useShowToastMessage
} from "@orchestrator-ui/orchestrator-ui-components";
import { Form, FormNotCompleteResponse } from "@orchestrator-ui/orchestrator-ui-components";
import {SurfApiClientContext} from "@/contexts/SurfApiClientContext";
import {useRouter} from "next/router";
import {PATH_SERVICE_TICKETS} from "@/constants-surf";
import {useTranslations} from "next-intl";

interface IProps {
    formKey: string;
    handleSubmit: (userInputs: { id: string }) => void;
    handleCancel?: () => void;
    ticketId?: string;
}

export function OpenForm({formKey, handleSubmit, handleCancel , ticketId}: IProps) {
    const t = useTranslations('cim.serviceTickets.toasts');
    const [form, setForm] = useState<Form>({});
    const { stepUserInput, hasNext } = form;
    const { cimApiClient } = useContext(SurfApiClientContext);
    const { showToastMessage } = useShowToastMessage();

    const router = useRouter()

    const submit = useCallback(
        (userInputs: object[]) => {
            userInputs = [{ ticket_id: ticketId }, ...userInputs]
            const promise = cimApiClient.cimStartForm(formKey, userInputs).then(
                (form) => {
                    handleSubmit(form);
                },
                (e) => {
                    if (
                        e.response.status === 400 &&
                        ["invalid statemachine transition", "unfinished inform"].includes(
                            e.response.data?.title.toLowerCase()
                        )
                    ) {
                        router.push(`${PATH_SERVICE_TICKETS}/${ticketId}`);
                    }
                    throw e;
                }
            );
            return cimApiClient.catchErrorStatus<any>(promise, 503, () => {
                router.push(`${PATH_SERVICE_TICKETS}`);
                showToastMessage(ToastTypes.ERROR,
                    t('backendProblem'),
                    t('error')
                );
            });
        },
        [ticketId, cimApiClient, formKey, handleSubmit, router, showToastMessage, t],
    );

    useEffect(() => {
        if (formKey) {
            cimApiClient.catchErrorStatus<FormNotCompleteResponse>(
                submit([]),
                510,
                (json) => {
                    setForm({
                        stepUserInput: json.form,
                        hasNext: json.hasNext ?? false,
                    });
                },
            );
        }
    }, [formKey, submit, cimApiClient]);

    return (
        <div>
            {stepUserInput && (
                <UserInputFormWizard
                    stepUserInput={stepUserInput}
                    validSubmit={submit}
                    cancel={handleCancel}
                    hasNext={hasNext ?? false}
                    isTask={false}
                />
            )}
        </div>
    );
}
