import {
    GraphqlQueryVariables,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsChassisResponse } from '@/rtk/endpoints/nmsChassis';
import { NmsChassisListItem } from '@/types';

const chassisListMutationApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        emptyNmsQuery: builder.query<
            NmsChassisResponse,
            GraphqlQueryVariables<NmsChassisListItem>
        >({ query: () => ({}) }),
        updateChassisNoteOptimistic: builder.mutation<
            { mockResponse: boolean },
            {
                queryName: string;
                subscriptionId: string;
                graphQlQueryVariables: GraphqlQueryVariables<NmsChassisListItem>;
                note: string;
            }
        >({
            queryFn: async () => ({ data: { mockResponse: true } }),
            async onQueryStarted(
                { queryName, subscriptionId, graphQlQueryVariables, ...patch },
                { dispatch, queryFulfilled },
            ) {
                const patchResult = dispatch(
                    chassisListMutationApi.util.updateQueryData(
                        // @ts-expect-error - Suggest ts ignore because of the type mismatch between emptyNmsQuery and queryName
                        queryName,
                        graphQlQueryVariables,
                        (draft: NmsChassisResponse) => {
                            const chassis = draft.chassis.find(
                                (item) =>
                                    item.subscriptionId === subscriptionId,
                            );
                            if (chassis) {
                                chassis.note = patch.note;
                            }
                        },
                    ),
                );
                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            },
        }),
    }),
});

export const { useUpdateChassisNoteOptimisticMutation } =
    chassisListMutationApi;
