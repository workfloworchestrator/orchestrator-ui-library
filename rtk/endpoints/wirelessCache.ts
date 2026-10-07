import { orchestratorApi } from '@orchestrator-ui/orchestrator-ui-components';

import { WirelessCacheTags } from '@/types';
import { getSurfCacheTag } from '@/utils/surfCacheTag';

// The backend reports a failed flush as a MutationError in the data, not as a GraphQL error.
export type WirelessCacheFlush =
    | { __typename: 'WirelessCacheFlush'; deletedKeys: number }
    | { __typename: 'MutationError'; message: string; details?: string };

type WirelessCacheFlushResult = {
    flushWirelessCache: WirelessCacheFlush;
};

export const flushWirelessCacheMutation = `
mutation FlushWirelessCache {
    flushWirelessCache {
        __typename
        ... on WirelessCacheFlush {
            deletedKeys
        }
        ... on MutationError {
            message
            details
        }
    }
}
`;

const wirelessCacheApi = orchestratorApi
    .enhanceEndpoints({ addTagTypes: [WirelessCacheTags.aruba] })
    .injectEndpoints({
        endpoints: (build) => ({
            flushWirelessCache: build.mutation<WirelessCacheFlush, void>({
                query: () => ({ document: flushWirelessCacheMutation }),
                transformResponse: (response: WirelessCacheFlushResult) =>
                    response.flushWirelessCache,
                // Everything on screen came out of the cache just dropped; refetch it live. A
                // failed flush left that cache in place, so refetching would only show it again.
                invalidatesTags: (result) =>
                    result?.__typename === 'WirelessCacheFlush'
                        ? getSurfCacheTag(WirelessCacheTags.aruba)
                        : [],
            }),
        }),
    });

export const { useFlushWirelessCacheMutation } = wirelessCacheApi;
