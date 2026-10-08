import { ApiName, SurfConfig } from '@/types';

import { getCustomApis } from './customApis';

const surfConfig = {
    cimApiBaseUrl: 'https://cim.example.test',
    cimGraphqlEndpoint: 'https://graphql-cim.example.test',
    imsBaseUrl: 'https://ims.example.test',
    nmsApiGraphqlEndpoint: 'https://graphql-nms.example.test',
} as SurfConfig;

describe('getCustomApis', () => {
    it('maps IMS to the configured IMS API base URL', () => {
        expect(getCustomApis(surfConfig)).toContainEqual({
            apiName: ApiName.IMS,
            apiBaseUrl: 'https://ims.example.test',
        });
    });
});
