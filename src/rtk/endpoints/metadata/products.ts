import { METADATA_PRODUCT_ENDPOINT } from '@/configuration/constants';
import { BaseQueryTypes, orchestratorApi } from '@/rtk';
import {
  GraphqlSearchEdge,
  GraphqlSearchPayload,
  GraphqlSearchResponse,
  getSearchVariables,
  toSelection,
} from '@/rtk/graphqlSearch';
import { CacheTagType, MetadataDescriptionParams, MetadataStatusParams, ProductDefinition } from '@/types';
import { getCacheTag } from '@/utils';

// Selected next to the requested columns: productId identifies the row and is needed to edit it.
// The nested lists are no search path of their own: they are only requested when their column is visible.
const getProductNodeSelection = (fields: string[], includeProductBlocks: boolean, includeFixedInputs: boolean) =>
  [
    'productId',
    ...(includeProductBlocks ? ['productBlocks { name }'] : []),
    ...(includeFixedInputs ? ['fixedInputs { name value }'] : []),
    ...fields.filter((field) => !['productBlocks', 'fixedInputs'].includes(field)).map(toSelection),
  ].join('\n');

export const getProductListSearchQuery = (
  fields: string[],
  includeProductBlocks: boolean,
  includeFixedInputs: boolean,
) =>
  `query ProductListSearch(
        $first: Int!
        $after: Int!
        $search: ResourceSearchInput
    ) {
        products(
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
                    ${getProductNodeSelection(fields, includeProductBlocks, includeFixedInputs)}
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
export type ProductSearchNode = Pick<ProductDefinition, 'productId'> & Partial<Omit<ProductDefinition, 'productId'>>;

export type ProductSearchEdge = GraphqlSearchEdge<ProductSearchNode>;

export type ProductListSearchResponse = GraphqlSearchResponse<ProductSearchNode>;

export type ProductListSearchPayload = GraphqlSearchPayload & {
  includeProductBlocks: boolean;
  includeFixedInputs: boolean;
};

const productsApi = orchestratorApi.injectEndpoints({
  endpoints: (builder) => ({
    getProductListSearch: builder.query<ProductListSearchResponse, ProductListSearchPayload>({
      query: (payload) => ({
        document: getProductListSearchQuery(payload.columns, payload.includeProductBlocks, payload.includeFixedInputs),
        variables: getSearchVariables(payload),
      }),
      transformResponse: ({ products }: { products: ProductListSearchResponse }) => products,
      providesTags: getCacheTag(CacheTagType.metadataProducts),
    }),
  }),
});

export const { useGetProductListSearchQuery, useLazyGetProductListSearchQuery } = productsApi;

const productRestApi = orchestratorApi.injectEndpoints({
  endpoints: (build) => ({
    updateProductDescription: build.mutation<null, MetadataDescriptionParams>({
      query: (product) => ({
        url: `${METADATA_PRODUCT_ENDPOINT}/${product.id}`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: {
          description: product.description,
        },
      }),
      extraOptions: {
        baseQueryType: BaseQueryTypes.fetch,
      },
      invalidatesTags: getCacheTag(CacheTagType.metadataProducts),
    }),
    updateProductStatus: build.mutation<null, MetadataStatusParams>({
      query: (product) => ({
        url: `${METADATA_PRODUCT_ENDPOINT}/${product.id}`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: {
          status: product.status,
        },
      }),
      extraOptions: {
        baseQueryType: BaseQueryTypes.fetch,
      },
      invalidatesTags: getCacheTag(CacheTagType.metadataProducts),
    }),
  }),
});

export const { useUpdateProductDescriptionMutation, useUpdateProductStatusMutation } = productRestApi;
