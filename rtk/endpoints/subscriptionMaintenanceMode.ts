import {
    BaseQueryTypes,
    CacheTagType,
    Subscription,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

const subscriptionMaintenanceModeApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        setSubscriptionInMaintenanceMode: build.mutation<
            void,
            Subscription['subscriptionId']
        >({
            query: (subscriptionId) => ({
                url: `processes/modify_core_link_maintenance`,
                method: 'POST',
                body: JSON.stringify([
                    { subscription_id: subscriptionId },
                    { maintenance_mode: true },
                ]),
                headers: {
                    'Content-Type': 'application/json',
                },
            }),
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
            invalidatesTags: (_result, _error, subscriptionId) => [
                {
                    type: CacheTagType.subscriptions,
                    id: subscriptionId,
                },
            ],
        }),
    }),
});

export const { useSetSubscriptionInMaintenanceModeMutation } =
    subscriptionMaintenanceModeApi;
