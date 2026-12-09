import {
  GraphqlSearchEdge,
  GraphqlSearchPayload,
  GraphqlSearchResponse,
  getSearchVariables,
  toSelection,
} from '@/rtk/graphqlSearch';
import { CACHETAG_TYPE_LIST, CacheTagType, Process, Subscription } from '@/types';
import { getCacheTag } from '@/utils/cacheTag';

import { orchestratorApi } from '../api';

// Selected next to the requested columns: processId identifies the row, isTask and userPermissions
// drive the row actions, and subscriptions is not a search path (it is only requested when its column is visible)
const getProcessNodeSelection = (fields: string[], includeSubscriptions: boolean) =>
  [
    'processId',
    'isTask',
    'userPermissions { retryAllowed resumeAllowed }',
    ...(includeSubscriptions ? ['subscriptions { searchEdges { node { subscriptionId description } } }'] : []),
    ...fields.map(toSelection),
  ].join('\n');

export const getProcessListSearchQuery = (fields: string[], includeSubscriptions: boolean) =>
  `query ProcessListSearch(
        $first: Int!
        $after: Int!
        $search: ResourceSearchInput
    ) {
        processes(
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
                    ${getProcessNodeSelection(fields, includeSubscriptions)}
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

export type ProcessSubscriptions = {
  searchEdges: { node: Pick<Subscription, 'subscriptionId' | 'description'> }[];
};

// Only the selected columns are present in a hit
export type ProcessSearchNode = Pick<Process, 'processId' | 'isTask'>
  & Partial<Omit<Process, 'product' | 'customer' | 'subscriptions'>> & {
    subscriptions?: ProcessSubscriptions;
    product?: Partial<NonNullable<Process['product']>>;
    customer?: Partial<Process['customer']>;
  };

export type ProcessSearchEdge = GraphqlSearchEdge<ProcessSearchNode>;

export type ProcessListSearchResponse = GraphqlSearchResponse<ProcessSearchNode>;

export type ProcessListSearchPayload = GraphqlSearchPayload & { includeSubscriptions: boolean };

const processApi = orchestratorApi.injectEndpoints({
  endpoints: (build) => ({
    getProcessListSearch: build.query<ProcessListSearchResponse, ProcessListSearchPayload>({
      query: (payload) => ({
        document: getProcessListSearchQuery(payload.columns, payload.includeSubscriptions),
        variables: getSearchVariables(payload),
      }),
      transformResponse: ({ processes }: { processes: ProcessListSearchResponse }) => processes,
      providesTags: getCacheTag(CacheTagType.processes, CACHETAG_TYPE_LIST),
    }),
  }),
});

export const { useGetProcessListSearchQuery, useLazyGetProcessListSearchQuery } = processApi;
