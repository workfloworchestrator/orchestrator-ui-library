import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { RIPE_INETNUM_PATH } from '@/constants-surf';
import { RipeData } from '@/types';

export type RipeDataApiResponse = {
    objects: {
        object: RipeData[];
    };
};

const ripeDataApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getRipeDataForRange: builder.query<RipeData, string>({
            query: (prefixId: string) => ({
                url: `${RIPE_INETNUM_PATH}/${prefixId}`,
                method: 'GET',
            }),
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
            transformResponse: (response: RipeDataApiResponse): RipeData => {
                const responseObject = response.objects.object;
                if (responseObject.length > 1) {
                    console.error(
                        `The RipeData query returned ${response.objects.object.length} results but expected 1`,
                    );
                }

                return responseObject[0];
            },
        }),
    }),
});

export const { useGetRipeDataForRangeQuery, useLazyGetRipeDataForRangeQuery } =
    ripeDataApi;
