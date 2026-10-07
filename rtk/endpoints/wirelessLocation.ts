import { orchestratorApi } from '@orchestrator-ui/orchestrator-ui-components';

import { WirelessCacheTags, WirelessLocation } from '@/types';
import { getSurfCacheTag } from '@/utils/surfCacheTag';

export type WirelessLocationResult = {
    wirelessLocation: WirelessLocation;
};

export type WirelessLocationQueryVariables = {
    subscriptionId: string;
};

export const wirelessLocationQuery = `
query WirelessLocationQuery($subscriptionId: UUID!) {
    wirelessLocation(subscriptionId: $subscriptionId) {
        subscriptionId
        description
        insync
        vendor
        managed
        imsLocationCode
        status
        notes
        jiraLocation {
            jiraLocationId
            name
            address
            city
            locationRef
            institute
        }
        matchedArubaSite {
            id
            name
            address
            city
        }
        jiraAccessPoints {
            key
            name
            model
            brand
            serial
            ciStatus
            firmwareVersion
            supplier
        }
        arubaAccessPoints {
            serial
            name
            model
            status
            siteName
            lastSeenAt
            uptimeMillis
            isOnline
        }
        comparison {
            serial
            arubaName
            arubaStatus
            arubaSite
            jiraName
            jiraKey
            jiraCiStatus
            matchStatus
        }
    }
}
`;

const wirelessLocationApi = orchestratorApi
    .enhanceEndpoints({ addTagTypes: [WirelessCacheTags.aruba] })
    .injectEndpoints({
        endpoints: (build) => ({
            getWirelessLocation: build.query<
                WirelessLocation,
                WirelessLocationQueryVariables
            >({
                query: (variables) => ({
                    document: wirelessLocationQuery,
                    variables,
                }),
                transformResponse: (response: WirelessLocationResult) =>
                    response.wirelessLocation,
                providesTags: getSurfCacheTag(WirelessCacheTags.aruba),
            }),
        }),
    });

export const { useGetWirelessLocationQuery } = wirelessLocationApi;
