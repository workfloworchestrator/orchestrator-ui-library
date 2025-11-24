import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { RIPE_INETNUM_PATH } from '@/constants-surf';
import { RipeData } from '@/types';

export type RipeDataApiResponse = RipeData;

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
        }),
    }),
});

export const { useGetRipeDataForRangeQuery, useLazyGetRipeDataForRangeQuery } =
    ripeDataApi;
