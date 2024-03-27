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

import { UserInputFormWizard } from '@orchestrator-ui/orchestrator-ui-components';
import { Form } from '@orchestrator-ui/orchestrator-ui-components';

import { useCreateFormMutation } from '@/rtk/endpoints/forms';

interface IProps {
    /* eslint-disable  @typescript-eslint/no-explicit-any */
    formKey: string;
    handleSubmit: (userInputs: any) => void;
    handleCancel?: () => void;
}

export function CreateServiceTicketForm(props: IProps) {
    const { formKey, handleSubmit, handleCancel } = props;
    const [form, setForm] = useState<Form>({});
    const { stepUserInput, hasNext } = form;
    console.log('STEP USER INPUT: ', stepUserInput);
    // const { cimApiClient } = useContext(SurfApiClientContext);

    const [createForm] = useCreateFormMutation();

    const submit = useCallback(
        (userInputs: object[]) => {
            return createForm({ formKey, userInputs })
                .unwrap()
                .then((form) => {
                    handleSubmit(form);
                });
        },
        [formKey, handleSubmit, createForm],
    );

    useEffect(() => {
        if (!stepUserInput) {
            console.log('YES USE EFFECT');
            submit([]).catch((err) => {
                if (err.data && err.status === 510) {
                    console.log('ERR DATA', err.data);
                    console.log('err status', err.status);
                    setForm({
                        stepUserInput: err.data.form,
                        hasNext: err.data.hasNext ?? false,
                    });
                } else {
                    throw err;
                }
            });
        }
    }, [stepUserInput, submit]);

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
