import {
    BaseQueryTypes,
    CacheTagType,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

const subscriptionMaintenanceModeApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        setSubscriptionInMaintenanceMode: build.mutation<
            { id: string },
            {
                subscriptionId: string;
                updatedIsInMaintenanceMode: boolean;
            }
        >({
            query: ({ subscriptionId, updatedIsInMaintenanceMode }) => ({
                url: `processes/modify_core_link_maintenance`,
                method: 'POST',
                body: JSON.stringify([
                    { subscription_id: subscriptionId },
                    { maintenance_mode: updatedIsInMaintenanceMode },
                ]),
                headers: {
                    'Content-Type': 'application/json',
                },
            }),
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
            invalidatesTags: (_result, _error, { subscriptionId }) => [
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
