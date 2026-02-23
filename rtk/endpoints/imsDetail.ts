import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ImsServiceData, PortResult } from '@/components/SurfRealTime/types';
import {
    IMS_INTERNAL_PORT_BY_IMS_PORT,
    IMS_NODE_BY_ID_PATH,
    IMS_PORT_BY_IMS_PORT,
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
        getImsPortByImsPort: builder.query<PortResult, string>({
            query: (id) => `${IMS_PORT_BY_IMS_PORT}/${id}`,
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
        getImsInternalPortByImsPort: builder.query<PortResult, string>({
            query: (id) => `${IMS_INTERNAL_PORT_BY_IMS_PORT}/${id}`,
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
        }),
        getImsServiceByImsServiceId: builder.query<ImsServiceData, string>({
            query: (id) => `${IMS_SERVICE_BY_IMS_SERVICE_ID_PATH}/${id}`,
            extraOptions: { baseQueryType: BaseQueryTypes.fetch },
        }),
    }),
});

export const {
    useLazyGetImsNodeByIdQuery,
    useLazyGetImsPortByImsPortQuery,
    useLazyGetImsInternalPortByImsPortQuery,
    useLazyGetImsServiceByImsServiceIdQuery,
    useGetImsNodeByIdQuery,
    useGetImsPortByImsPortQuery,
    useGetImsServiceByImsServiceIdQuery,
} = imsDetailApi;
