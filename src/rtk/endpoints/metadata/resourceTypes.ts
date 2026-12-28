import { METADATA_RESOURCE_TYPE_ENDPOINT } from '@/configuration';
import { BaseQueryTypes, orchestratorApi } from '@/rtk';
import { GraphqlSearchPayload, GraphqlSearchResponse, getSearchVariables } from '@/rtk/graphqlSearch';
import { CacheTagType, MetadataDescriptionParams, ResourceTypeDefinition } from '@/types';
import { getCacheTag } from '@/utils';

// All columns are always requested, so hiding and showing a column never leaves rows without its data
export const resourceTypeListSearchQuery = `query ResourceTypeListSearch(
        $first: Int!
        $after: Int!
        $search: ResourceSearchInput
    ) {
        resourceTypes(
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
                    retriever
                }
                node {
                    resourceTypeId
                    resourceType
                    description
                    productBlocks { productBlockId name }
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

export type ResourceTypeListSearchResponse = GraphqlSearchResponse<ResourceTypeDefinition>;

const resourceTypesApi = orchestratorApi.injectEndpoints({
  endpoints: (builder) => ({
    getResourceTypeListSearch: builder.query<ResourceTypeListSearchResponse, GraphqlSearchPayload>({
      query: (payload) => ({
        document: resourceTypeListSearchQuery,
        variables: getSearchVariables(payload),
      }),
      transformResponse: ({ resourceTypes }: { resourceTypes: ResourceTypeListSearchResponse }) => resourceTypes,
      providesTags: getCacheTag(CacheTagType.metadataResourceTypes),
    }),
  }),
});

export const { useGetResourceTypeListSearchQuery, useLazyGetResourceTypeListSearchQuery } = resourceTypesApi;

const resourceTypesRestApi = orchestratorApi.injectEndpoints({
  endpoints: (build) => ({
    updateResourceType: build.mutation<null, MetadataDescriptionParams>({
      query: (resourceType) => ({
        url: `${METADATA_RESOURCE_TYPE_ENDPOINT}/${resourceType.id}`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: {
          description: resourceType.description,
        },
      }),
      extraOptions: {
        baseQueryType: BaseQueryTypes.fetch,
      },
      invalidatesTags: getCacheTag(CacheTagType.metadataResourceTypes),
    }),
  }),
});

export const { useUpdateResourceTypeMutation } = resourceTypesRestApi;
