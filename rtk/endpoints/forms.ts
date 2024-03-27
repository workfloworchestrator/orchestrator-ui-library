import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { CIM_FORMS_ENDPOINT } from '@/constants-surf';
import { ApiName, ServiceTicketDefinition } from '@/types';

const formsApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        createForm: build.mutation<
            ServiceTicketDefinition[],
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
            // transformErrorResponse: (err: {status: number, data: object}, _meta, arg) => {
            //     console.log('err', err);
            //     return err
            // },
            extraOptions: {
                apiName: ApiName.CIM,
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
    }),
});

export const { useCreateFormMutation } = formsApi;
