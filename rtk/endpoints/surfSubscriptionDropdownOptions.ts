// import { SUBSCRIPTION_DROPDOWN_OPTIONS_ENDPOINT } from '@/configuration';
import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import type { Option } from '@/types';

export const SUBSCRIPTION_DROPDOWN_OPTIONS_ENDPOINT =
    'surf/subscriptions/dropdown-options';

export type SurfSubscriptionDropdownOptionsFilterParams = {
    product_tags?: string[];
    product_ids?: string[];
    statuses?: string[];
    exclude_subscription_ids?: string[];
    customer_ids?: string[];
    port_modes?: string[];
    bandwidth?: number;
};

/**
 * Serialize URL parameters object to a string.
 *
 * @param params Object with url parameters, values can be scalar or array, i.e. {a: [1, 2], b: [3], c: 4}
 * @returns the url parameter string, i.e. ?a=1&a=2&b=3&c=4
 */
export function toUrlParams(params: Record<string, unknown>): string {
    const urlParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (Array.isArray(value)) {
            value.forEach((v) => {
                urlParams.append(key, String(v));
            });
        } else if (value !== undefined) {
            urlParams.append(key, String(value));
        }
    });

    return urlParams.toString();
}

const surfSubscriptionDropdownOptionsApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getSurfSubscriptionDropdownOptions: build.query<
            Option<string>[],
            { params: SurfSubscriptionDropdownOptionsFilterParams }
        >({
            query: ({ params }) => ({
                url: SUBSCRIPTION_DROPDOWN_OPTIONS_ENDPOINT,
                params: params,
            }),
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
                paramsSerializer: toUrlParams,
            },
        }),
    }),
});

export const {
    useGetSurfSubscriptionDropdownOptionsQuery,
    useLazyGetSurfSubscriptionDropdownOptionsQuery,
} = surfSubscriptionDropdownOptionsApi;
