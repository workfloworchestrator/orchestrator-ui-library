import { BaseQueryTypes, orchestratorApi } from '@/rtk';
import { CACHETAG_TYPE_LIST, CacheTagType, Process, ProcessListResult, ProcessStatus } from '@/types';
import { getCacheTag } from '@/utils/cacheTag';
import { toPathSegment } from '@/utils/pathSegment';

const PROCESS_ENDPOINT = 'processes';

export const subscriptionRunningProcessQuery = `
    query SubscriptionRunningProcess($filterBy: [GraphqlFilter!]) {
        processes(first: 1, after: 0, filterBy: $filterBy, sortBy: { field: "startedAt", order: DESC }) {
            page {
                workflowName
            }
        }
    }
`;

export type SubscriptionRunningProcess = Pick<Process, 'workflowName'>;

export type SubscriptionRunningProcessResponse = {
  runningProcess: SubscriptionRunningProcess | null;
};

const subscriptionRunningProcessApi = orchestratorApi.injectEndpoints({
  endpoints: (build) => ({
    getSubscriptionRunningProcess: build.query<SubscriptionRunningProcessResponse, { subscriptionId: string }>({
      query: ({ subscriptionId }) => ({
        document: subscriptionRunningProcessQuery,
        variables: {
          filterBy: [
            { field: 'subscriptionId', value: subscriptionId },
            { field: 'lastStatus', value: ProcessStatus.RUNNING },
          ],
        },
      }),
      transformResponse: (response: ProcessListResult<SubscriptionRunningProcess>) => ({
        runningProcess: response.processes.page?.[0] ?? null,
      }),
      providesTags: (result, error, { subscriptionId }) => [
        ...getCacheTag(CacheTagType.processes, CACHETAG_TYPE_LIST),
        ...getCacheTag(CacheTagType.subscriptions, subscriptionId),
      ],
    }),
    startSubscriptionProcessWithOptimisticUpdate: build.mutation<
      { id: string },
      { subscriptionId: string; workflowName: string }
    >({
      query: ({ subscriptionId, workflowName }) => ({
        url: `${PROCESS_ENDPOINT}/${toPathSegment(workflowName)}`,
        method: 'POST',
        body: JSON.stringify([{ subscription_id: subscriptionId }]),
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      extraOptions: {
        baseQueryType: BaseQueryTypes.fetch,
      },
      async onQueryStarted({ subscriptionId, workflowName }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          subscriptionRunningProcessApi.util.updateQueryData(
            'getSubscriptionRunningProcess',
            { subscriptionId },
            (draft) => {
              draft.runningProcess = { workflowName };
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

export const { useGetSubscriptionRunningProcessQuery, useStartSubscriptionProcessWithOptimisticUpdateMutation } =
  subscriptionRunningProcessApi;
