import { METADATA_PRODUCT_BLOCK_ENDPOINT } from '@/configuration';
import { BaseQueryTypes, orchestratorApi } from '@/rtk';
import {
  GraphqlSearchEdge,
  GraphqlSearchPayload,
  GraphqlSearchResponse,
  getSearchVariables,
  toSelection,
} from '@/rtk/graphqlSearch';
import { MetadataDescriptionParams } from '@/types';
import { CacheTagType, ProductBlockDefinition } from '@/types';
import { getCacheTag } from '@/utils';

const NESTED_LIST_FIELDS = ['resourceTypes', 'dependsOn'];

// Selected next to the requested columns: productBlockId identifies the row and is needed to edit it.
// The nested lists are no search path of their own: they are only requested when their column is visible.
const getProductBlockNodeSelection = (fields: string[], includeResourceTypes: boolean, includeDependsOn: boolean) =>
  [
    'productBlockId',
    ...(includeResourceTypes ? ['resourceTypes { resourceType description resourceTypeId }'] : []),
    ...(includeDependsOn ? ['dependsOn { name }'] : []),
    ...fields.filter((field) => !NESTED_LIST_FIELDS.includes(field)).map(toSelection),
  ].join('\n');

export const getProductBlockListSearchQuery = (
  fields: string[],
  includeResourceTypes: boolean,
  includeDependsOn: boolean,
) =>
  `query ProductBlockListSearch(
        $first: Int!
        $after: Int!
        $search: ResourceSearchInput
    ) {
        productBlocks(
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
                    ${getProductBlockNodeSelection(fields, includeResourceTypes, includeDependsOn)}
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

// Only the selected columns are present in a hit
export type ProductBlockSearchNode = Pick<ProductBlockDefinition, 'productBlockId'>
  & Partial<Omit<ProductBlockDefinition, 'productBlockId'>>;

export type ProductBlockSearchEdge = GraphqlSearchEdge<ProductBlockSearchNode>;

export type ProductBlockListSearchResponse = GraphqlSearchResponse<ProductBlockSearchNode>;

export type ProductBlockListSearchPayload = GraphqlSearchPayload & {
  includeResourceTypes: boolean;
  includeDependsOn: boolean;
};

const productBlocksApi = orchestratorApi.injectEndpoints({
  endpoints: (builder) => ({
    getProductBlockListSearch: builder.query<ProductBlockListSearchResponse, ProductBlockListSearchPayload>({
      query: (payload) => ({
        document: getProductBlockListSearchQuery(
          payload.columns,
          payload.includeResourceTypes,
          payload.includeDependsOn,
        ),
        variables: getSearchVariables(payload),
      }),
      transformResponse: ({ productBlocks }: { productBlocks: ProductBlockListSearchResponse }) => productBlocks,
      providesTags: getCacheTag(CacheTagType.metadataProductBlocks),
    }),
  }),
});

export const { useGetProductBlockListSearchQuery, useLazyGetProductBlockListSearchQuery } = productBlocksApi;

const productBlocksRestApi = orchestratorApi.injectEndpoints({
  endpoints: (build) => ({
    updateProductBlock: build.mutation<null, MetadataDescriptionParams>({
      query: (productBlock) => ({
        url: `${METADATA_PRODUCT_BLOCK_ENDPOINT}/${productBlock.id}`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: {
          description: productBlock.description,
        },
      }),
      extraOptions: {
        baseQueryType: BaseQueryTypes.fetch,
      },
      invalidatesTags: getCacheTag(CacheTagType.metadataProductBlocks),
    }),
  }),
});

export const { useUpdateProductBlockMutation } = productBlocksRestApi;
