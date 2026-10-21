import Router from 'next/router';

import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { CIM_FORMS_ENDPOINT } from '@/constants-surf';
import { ApiName, EmailServiceTicketPayload } from '@/types';
import { getStartProcessUserInputs } from '@/utils/startProcessUserInputs';

export const surfFormsApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        startProcess: build.mutation<
            { id: string },
            { workflowName: string; userInputs: object[] }
        >({
            query: ({ workflowName, userInputs }) => ({
                url: `processes/${workflowName}`,
                method: 'POST',
                body: JSON.stringify(
                    getStartProcessUserInputs(
                        workflowName,
                        userInputs,
                        Router.router?.query.olo_circuit_id,
                    ),
                ),
                headers: {
                    'Content-Type': 'application/json',
                },
            }),
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
        cimForm: build.mutation<
            EmailServiceTicketPayload,
            { formKey: string; userInputs: object[] }
        >({
            query: ({ formKey, userInputs }) => ({
                url: `${CIM_FORMS_ENDPOINT}/${formKey}`,
                method: 'POST',
                body: JSON.stringify(userInputs),
                headers: {
                    'Content-Type': 'application/json',
                },
            }),
            extraOptions: {
                apiName: ApiName.CIM,
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
    }),
    overrideExisting: true,
});

export const { useCimFormMutation } = surfFormsApi;
