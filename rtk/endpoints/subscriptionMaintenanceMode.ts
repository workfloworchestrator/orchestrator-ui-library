import {
    BaseQueryTypes,
    CacheTagType,
    PROCESSES_ENDPOINT,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { OrchestratorWorkflow } from '@/types';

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
                url: `${PROCESSES_ENDPOINT}/${OrchestratorWorkflow.MODIFY_CORE_LINK_MAINTENANCE}`,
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
