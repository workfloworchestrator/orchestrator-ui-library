import { WORKFLOW_USER_GUIDES_ENDPOINT } from '@/configuration';
import { BaseQueryTypes, orchestratorApi } from '@/rtk';
import { toPathSegment } from '@/utils/pathSegment';

export interface WorkflowGuideResponse {
  content: string;
}

const workflowGuidesApi = orchestratorApi.injectEndpoints({
  endpoints: (build) => ({
    getWorkflowGuide: build.query<WorkflowGuideResponse, { workflowName: string }>({
      query: ({ workflowName }) => ({
        url: `${WORKFLOW_USER_GUIDES_ENDPOINT}/${toPathSegment(workflowName)}`,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      transformResponse: (content: string): WorkflowGuideResponse => ({ content: content ?? '' }),
      extraOptions: {
        baseQueryType: BaseQueryTypes.fetch,
      },
    }),
  }),
});

export const { useGetWorkflowGuideQuery } = workflowGuidesApi;
