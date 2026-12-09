import { METADATA_WORKFLOWS_ENDPOINT } from '@/configuration';
import { BaseQueryTypes, orchestratorApi } from '@/rtk';
import {
  GraphqlSearchEdge,
  GraphqlSearchPayload,
  GraphqlSearchResponse,
  getSearchVariables,
  toSelection,
} from '@/rtk/graphqlSearch';
import {
  BaseGraphQlResult,
  CacheTagType,
  GraphqlQueryVariables,
  MetadataDescriptionParams,
  WorkflowDefinition,
  WorkflowDefinitionsResult,
} from '@/types';

export const workflowsDescription = `
query MetadataWorkflowsDescription(
    $workflowName: String!
) {
    workflows(
        filterBy: [{ field: "name", value: $workflowName }]
    ) {
        page {
            name
            description
        }
    }
}
`;

export const workflowsQuery = `
query MetadataWorkflows(
    $first: Int!
    $after: Int!
    $sortBy: [GraphqlSort!]
    $query: String
) {
    workflows(
        first: $first
        after: $after
        sortBy: $sortBy
        query: $query
        filterBy: { field: "target", value: "CREATE|MODIFY|TERMINATE|RECONCILE" }
    ) {
        page {
            workflowId
            name
            description
            target
            isTask
            products {
                tag
            }
            createdAt
        }
        pageInfo {
            endCursor
            hasNextPage
            hasPreviousPage
            startCursor
            totalItems
            sortFields
            filterFields
        }
    }
}
`;

// Selected next to the requested columns: workflowId identifies the row, and products is not a search path
// (it is only requested when its column is visible)
const getWorkflowNodeSelection = (fields: string[], includeProducts: boolean) =>
  ['workflowId', ...(includeProducts ? ['products { tag }'] : []), ...fields.map(toSelection)].join('\n');

export const getWorkflowListSearchQuery = (fields: string[], includeProducts: boolean) => `
query MetadataWorkflowListSearch(
    $first: Int!
    $after: Int!
    $search: ResourceSearchInput
) {
    workflows(
        first: $first
        after: $after
        search: $search
    ) {
        searchEdges {
            score
            matchingFields {
                text
                path
                highlightIndices
            }
            node {
                ${getWorkflowNodeSelection(fields, includeProducts)}
            }
        }
        pageInfo {
            totalItems
            hasNextPage
        }
        nextPageCursor
    }
}
`;

export type WorkflowsDescriptionQueryVariables = {
  workflowName: string;
};

export type WorkflowsDescriptionResponse = Pick<WorkflowDefinition, 'name' | 'description'>;

export type WorkflowsResponse = {
  workflows: WorkflowDefinition[];
} & BaseGraphQlResult;

// Only the selected columns are present in a hit
export type WorkflowSearchNode = Pick<WorkflowDefinition, 'workflowId'>
  & Partial<Omit<WorkflowDefinition, 'workflowId' | 'products'>> & {
    products?: Pick<WorkflowDefinition['products'][number], 'tag'>[];
  };

export type WorkflowSearchEdge = GraphqlSearchEdge<WorkflowSearchNode>;

export type WorkflowListSearchResponse = GraphqlSearchResponse<WorkflowSearchNode>;

export type WorkflowListSearchPayload = GraphqlSearchPayload & { includeProducts: boolean };

const workflowsApi = orchestratorApi.injectEndpoints({
  endpoints: (builder) => ({
    getWorkflows: builder.query<WorkflowsResponse | undefined, GraphqlQueryVariables<WorkflowDefinition>>({
      query: (variables) => ({
        document: workflowsQuery,
        variables,
      }),
      transformResponse: (response: WorkflowDefinitionsResult | undefined): WorkflowsResponse | undefined => {
        if (!response) {
          return undefined;
        }

        const workflows = response?.workflows.page || [];
        const pageInfo = response?.workflows.pageInfo || {};

        return {
          workflows,
          pageInfo,
        };
      },
    }),
    getWorkflowListSearch: builder.query<WorkflowListSearchResponse, WorkflowListSearchPayload>({
      query: (payload) => ({
        document: getWorkflowListSearchQuery(payload.columns, payload.includeProducts),
        variables: getSearchVariables(payload),
      }),
      transformResponse: ({ workflows }: { workflows: WorkflowListSearchResponse }) => workflows,
      providesTags: [CacheTagType.scheduledTasks],
    }),
    getDescriptionForWorkflowName: builder.query<WorkflowsDescriptionResponse, WorkflowsDescriptionQueryVariables>({
      query: (variables) => ({
        document: workflowsDescription,
        variables,
      }),
      transformResponse: (
        response: WorkflowDefinitionsResult<Pick<WorkflowDefinition, 'name' | 'description'>>,
        _,
        variables,
      ): WorkflowsDescriptionResponse => {
        const workflows = response.workflows.page || [];
        const workflow = workflows.find(({ name }) => name === variables.workflowName);

        if (!workflow) {
          throw new Error(`No workflow found with name ${variables.workflowName}`);
        }

        const { name, description } = workflow;
        return {
          name,
          description,
        };
      },
    }),
  }),
});

export const {
  useGetWorkflowsQuery,
  useLazyGetWorkflowsQuery,
  useGetWorkflowListSearchQuery,
  useLazyGetWorkflowListSearchQuery,
  useGetDescriptionForWorkflowNameQuery,
} = workflowsApi;

const workflowsRestApi = orchestratorApi.injectEndpoints({
  endpoints: (build) => ({
    updateWorkflow: build.mutation<null, MetadataDescriptionParams>({
      query: (workflow) => ({
        url: `${METADATA_WORKFLOWS_ENDPOINT}/${workflow.id}`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: {
          description: workflow.description,
        },
      }),
      extraOptions: {
        baseQueryType: BaseQueryTypes.fetch,
      },
    }),
  }),
});

export const { useUpdateWorkflowMutation } = workflowsRestApi;
