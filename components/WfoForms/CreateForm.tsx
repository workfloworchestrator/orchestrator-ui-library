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

import {UserInputFormWizard} from "@orchestrator-ui/orchestrator-ui-components";
import { Form, FormNotCompleteResponse } from "@orchestrator-ui/orchestrator-ui-components";
// import {useAxiosCimApiClient} from "@/components/WfoForms/axiosApiClients";
import {SurfApiClientContext} from "@/contexts/SurfApiClientContext";

interface IProps {
    /* eslint-disable  @typescript-eslint/no-explicit-any */
    preselectedInput?: unknown;
    formKey: string;
    handleSubmit: (userInputs: any) => void;
    handleCancel?: () => void;
    ticketId?: string;
}

export function CreateForm(props: IProps) {
    const { preselectedInput, formKey, handleSubmit, handleCancel , ticketId} = props;
    const [form, setForm] = useState<Form>({});
    const { stepUserInput, hasNext } = form;
    const { cimApiClient } = useContext(SurfApiClientContext);

    const submit = useCallback(
        (userInputs: object[]) => {
            ticketId ? userInputs = [{ ticket_id: ticketId }, ...userInputs] : userInputs;

            return cimApiClient.cimStartForm(formKey, userInputs).then((form) => {
                handleSubmit(form);
            });
        },
        [formKey, handleSubmit, cimApiClient],
    );

    useEffect(() => {
        if (formKey && cimApiClient) {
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
    }, [formKey, submit, preselectedInput, cimApiClient]);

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
