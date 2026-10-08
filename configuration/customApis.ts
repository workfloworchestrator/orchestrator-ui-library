import { ApiName, SurfConfig } from '@/types';

type CustomApi = {
    apiName: ApiName;
    apiBaseUrl: string;
};

export const getCustomApis = (surfConfig?: SurfConfig): CustomApi[] => [
    {
        apiName: ApiName.IMS,
        apiBaseUrl: surfConfig?.imsBaseUrl ?? '',
    },
    {
        apiName: ApiName.CIM,
        apiBaseUrl: surfConfig?.cimApiBaseUrl ?? '',
    },
    {
        apiName: ApiName.GRAPHQL_CIM,
        apiBaseUrl: surfConfig?.cimGraphqlEndpoint ?? '',
    },
    {
        apiName: ApiName.GRAPHQL_NMS_API,
        apiBaseUrl: surfConfig?.nmsApiGraphqlEndpoint ?? '',
    },
];
