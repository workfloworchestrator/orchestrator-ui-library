import { orchestratorApi } from '@orchestrator-ui/orchestrator-ui-components';

import { WirelessCacheTags, WirelessUnassignedAccessPoints } from '@/types';
import { getSurfCacheTag } from '@/utils/surfCacheTag';

export type WirelessUnassignedAccessPointsResult = {
    wirelessUnassignedAccessPoints: WirelessUnassignedAccessPoints;
};

export type WirelessUnassignedAccessPointsQueryVariables = {
    customerId: string;
};

export const wirelessUnassignedAccessPointsQuery = `
query WirelessUnassignedAccessPointsQuery($customerId: String!) {
    wirelessUnassignedAccessPoints(customerId: $customerId) {
        notes
        accessPoints {
            serial
            name
            model
            status
            siteName
            lastSeenAt
            uptimeMillis
            isOnline
        }
    }
}
`;

const wirelessUnassignedAccessPointsApi = orchestratorApi
    .enhanceEndpoints({ addTagTypes: [WirelessCacheTags.aruba] })
    .injectEndpoints({
        endpoints: (build) => ({
            getWirelessUnassignedAccessPoints: build.query<
                WirelessUnassignedAccessPoints,
                WirelessUnassignedAccessPointsQueryVariables
            >({
                query: (variables) => ({
                    document: wirelessUnassignedAccessPointsQuery,
                    variables,
                }),
                transformResponse: (
                    response: WirelessUnassignedAccessPointsResult,
                ) => response.wirelessUnassignedAccessPoints,
                providesTags: getSurfCacheTag(WirelessCacheTags.aruba),
            }),
        }),
    });

export const { useGetWirelessUnassignedAccessPointsQuery } =
    wirelessUnassignedAccessPointsApi;
