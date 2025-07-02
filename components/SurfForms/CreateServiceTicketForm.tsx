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
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { useRouter } from 'next/router';

import {
    FormNotCompleteResponse,
    HttpStatus,
    UserInputFormWizard,
    handlePromiseErrorWithCallback,
} from '@orchestrator-ui/orchestrator-ui-components';
import { Form } from '@orchestrator-ui/orchestrator-ui-components';

import { useCimFormMutation } from '@/rtk/endpoints/forms';
import { ServiceTicketType } from '@/types';

interface IProps {
    /* eslint-disable  @typescript-eslint/no-explicit-any */
    formKey: string;
    handleCreateTicket: (userInputs: any) => void;
    handleCancel?: () => void;
}

export function CreateServiceTicketForm(props: IProps) {
    const { formKey, handleCreateTicket, handleCancel } = props;
    const router = useRouter();
    const [form, setForm] = useState<Form>({});
    const { stepUserInput, hasNext } = form;
    const { cimTicketType } = router.query as {
        cimTicketType: ServiceTicketType;
    };

    const getInitialStepInput = useMemo(
        () => ({ cim_ticket_type: cimTicketType }),
        [cimTicketType],
    );

    const [cimForm] = useCimFormMutation();

    const stepSubmit = useCallback(
        (userInputs: object[]) => {
            const userInputsWithTicketType = [
                getInitialStepInput,
                ...userInputs,
            ];
            return cimForm({ formKey, userInputs: userInputsWithTicketType })
                .unwrap()
                .then((form) => {
                    handleCreateTicket(form);
                });
        },
        [getInitialStepInput, cimForm, formKey, handleCreateTicket],
    );

    const setFormCallback = (data: FormNotCompleteResponse) =>
        setForm({
            stepUserInput: data.form,
            hasNext: data.meta?.hasNext ?? false,
        });

    useEffect(() => {
        if (!stepUserInput) {
            handlePromiseErrorWithCallback<FormNotCompleteResponse>(
                stepSubmit([]),
                HttpStatus.FormNotComplete,
                setFormCallback,
            );
        }
    }, [stepUserInput, stepSubmit]);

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
