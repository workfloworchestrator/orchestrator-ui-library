import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import { RIPE_INETNUM_PATH } from '@/constants-surf';
import { ApiName, RipeData } from '@/types';

export type RipeDataApiResponse = {
    objects: {
        object: RipeData[];
    };
};

const ripeDataApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getRipeDataForRange: builder.query<RipeData, string>({
            query: (range: string) => ({
                url: `${RIPE_INETNUM_PATH}/${range}`,
                method: 'GET',
            }),
            extraOptions: {
                apiName: ApiName.RIPE_PROXY,
                baseQueryType: BaseQueryTypes.fetch,
            },
            transformResponse: (response: RipeDataApiResponse): RipeData => {
                if (response.objects.object.length > 1) {
                    console.error(
                        `The RipeData query returned ${response.objects.object.length} results but expected 1`,
                    );
                }

                return response.objects.object[0];
            },
            transformErrorResponse(
                error: FetchBaseQueryError,
            ): FetchBaseQueryError['status'] {
                return error.status;
            },
        }),
    }),
});

export const { useGetRipeDataForRangeQuery, useLazyGetRipeDataForRangeQuery } =
    ripeDataApi;
