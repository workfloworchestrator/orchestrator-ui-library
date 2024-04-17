import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { CIM_FORMS_ENDPOINT } from '@/constants-surf';
import { ApiName, EmailServiceTicketPayload } from '@/types';

const surfFormsApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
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
});

export const { useCimFormMutation } = surfFormsApi;
