import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    IMS_NODE_BY_ID_PATH,
    IMS_SERVICE_BY_IMS_SERVICE_ID_PATH,
} from '@/constants-surf';

const imsDetailApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        // The return type for these endpoints "object" because the data is directly rendered in a table
        getImsNodeById: builder.query<object, string>({
            query: (id) => `${IMS_NODE_BY_ID_PATH}/${id}`,
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
        getImsServiceByImsServiceId: builder.query<object, string>({
            query: (id) => `${IMS_SERVICE_BY_IMS_SERVICE_ID_PATH}/${id}`,
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
    }),
});

export const {
    useGetImsNodeByIdQuery,
    useLazyGetImsNodeByIdQuery,
    useGetImsServiceByImsServiceIdQuery,
    useLazyGetImsServiceByImsServiceIdQuery,
} = imsDetailApi;
