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
import React, { useCallback, useEffect, useState } from 'react';

import {UserInputFormWizard} from "@orchestrator-ui/orchestrator-ui-components";
import { Form, FormNotCompleteResponse } from "@orchestrator-ui/orchestrator-ui-components";
import {useAxiosCimApiClient} from "@/components/WfoForms/axiosApiClients";

interface IProps {
    /* eslint-disable  @typescript-eslint/no-explicit-any */
    preselectedInput?: unknown;
    formKey: string;
    handleSubmit: (userInputs: any) => void;
    handleCancel?: () => void;
}

export function CreateForm(props: IProps) {
    const { preselectedInput, formKey, handleSubmit, handleCancel } = props;
    const [form, setForm] = useState<Form>({});
    const { stepUserInput, hasNext } = form;
    const apiClient = useAxiosCimApiClient();

    const submit = useCallback(
        (userInputs: object[]) => {
            return apiClient.cimStartForm(formKey, userInputs).then((form) => {
                handleSubmit(form);
            });
        },
        [formKey, handleSubmit, apiClient],
    );

    useEffect(() => {
        if (formKey && apiClient) {
            apiClient.catchErrorStatus<FormNotCompleteResponse>(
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
    }, [formKey, submit, preselectedInput, apiClient]);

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
