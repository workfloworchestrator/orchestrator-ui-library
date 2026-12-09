import { MAXIMUM_ITEMS_FOR_BULK_FETCHING } from '@/configuration';
import type { GraphqlSearchEdge, GraphqlSearchPayload, GraphqlSearchResponse } from '@/rtk/graphqlSearch';
import { type Filter, RetrieverType } from '@/types';

import {
  GRAPHQL_EXPORT_PAGE_SIZE,
  fetchGraphqlSearchExport,
  getGraphqlSearchExportTruncation,
} from './graphqlSearchExport';

type ProductNode = {
  id: string;
  name: string;
  description: string;
  resourceTypes?: string[];
};

const COMMITTED_FILTER: Filter = {
  op: 'AND',
  children: [{ path: 'name', condition: { op: 'like', value: 'a' } }],
};

type ProductSearchPayload = GraphqlSearchPayload & {
  includeProductBlocks: boolean;
  includeFixedInputs: boolean;
};

const getSearchPayload = (overrides: Partial<ProductSearchPayload> = {}): ProductSearchPayload => ({
  query: '',
  limit: 5,
  offset: 300,
  columns: ['name', 'description'],
  order_by: { element: 'name', direction: 'asc' },
  retriever: RetrieverType.Fuzzy,
  filters: COMMITTED_FILTER,
  includeProductBlocks: true,
  includeFixedInputs: false,
  ...overrides,
});

const getEdge = (index: number): GraphqlSearchEdge<ProductNode> => ({
  score: index,
  matchingFields: [],
  node: { id: `id-${index}`, name: `name-${index}`, description: `description-${index}` },
});

const getFullPage = (pageIndex: number): GraphqlSearchEdge<ProductNode>[] =>
  Array.from({ length: GRAPHQL_EXPORT_PAGE_SIZE }, (_, index) => getEdge(pageIndex * GRAPHQL_EXPORT_PAGE_SIZE + index));

const getPage = (
  edges: GraphqlSearchEdge<ProductNode>[],
  { hasNextPage = false, totalItems = edges.length, nextPageCursor = null as string | null } = {},
): GraphqlSearchResponse<ProductNode> => ({
  searchEdges: edges,
  pageInfo: { hasNextPage, totalItems },
  nextPageCursor,
});

const createFetchPage = (pages: GraphqlSearchResponse<ProductNode>[]) => {
  let callIndex = 0;
  const fetchPage = jest.fn<Promise<GraphqlSearchResponse<ProductNode>>, [ProductSearchPayload]>(async () => {
    const page = pages[Math.min(callIndex, pages.length - 1)];
    callIndex += 1;
    return page;
  });
  return fetchPage;
};

describe('fetchGraphqlSearchExport', () => {
  it('resets a later table page to the first export page without touching the committed payload', async () => {
    const searchPayload = getSearchPayload({ offset: 300, cursor: 'table-cursor' });
    const committedPayload = JSON.parse(JSON.stringify(searchPayload));
    const fetchPage = createFetchPage([getPage([getEdge(0)])]);

    await fetchGraphqlSearchExport(searchPayload, fetchPage);

    expect(fetchPage).toHaveBeenCalledTimes(1);
    expect(fetchPage.mock.calls[0][0]).toEqual({
      ...committedPayload,
      limit: GRAPHQL_EXPORT_PAGE_SIZE,
      offset: 0,
      cursor: undefined,
    });
    expect(searchPayload).toEqual(committedPayload);
  });

  it('pages a structured search with offsets and aggregates the edges in order', async () => {
    const fetchPage = createFetchPage([
      getPage(getFullPage(0), { hasNextPage: true, totalItems: 250 }),
      getPage(getFullPage(1), { hasNextPage: true, totalItems: 250 }),
      getPage(
        Array.from({ length: 50 }, (_, index) => getEdge(200 + index)),
        { totalItems: 250 },
      ),
    ]);

    const response = await fetchGraphqlSearchExport(getSearchPayload({ query: '' }), fetchPage);

    expect(fetchPage).toHaveBeenCalledTimes(3);
    expect(fetchPage.mock.calls.map(([payload]) => payload.offset)).toEqual([0, 100, 200]);
    expect(fetchPage.mock.calls.map(([payload]) => payload)).toEqual(
      [0, 100, 200].map((offset) => ({ ...getSearchPayload({ query: '' }), limit: GRAPHQL_EXPORT_PAGE_SIZE, offset })),
    );
    expect(response.searchEdges).toHaveLength(250);
    expect(response.searchEdges.map(({ node }) => node.id)).toEqual(
      Array.from({ length: 250 }, (_, index) => `id-${index}`),
    );
    expect(response.pageInfo).toEqual({ hasNextPage: false, totalItems: 250 });
  });

  it('stops at the maximum number of rows after ten full structured pages', async () => {
    const fetchPage = createFetchPage([getPage(getFullPage(0), { hasNextPage: true, totalItems: 5000 })]);

    const response = await fetchGraphqlSearchExport(getSearchPayload({ query: '' }), fetchPage);

    expect(fetchPage).toHaveBeenCalledTimes(MAXIMUM_ITEMS_FOR_BULK_FETCHING / GRAPHQL_EXPORT_PAGE_SIZE);
    expect(fetchPage.mock.calls.map(([payload]) => payload.offset)).toEqual([
      0, 100, 200, 300, 400, 500, 600, 700, 800, 900,
    ]);
    expect(response.searchEdges).toHaveLength(MAXIMUM_ITEMS_FOR_BULK_FETCHING);
    expect(response.pageInfo.hasNextPage).toBe(true);
  });

  it('pages a text search with cursors while keeping the offset at zero', async () => {
    const fetchPage = createFetchPage([
      getPage([getEdge(0)], { hasNextPage: true, nextPageCursor: 'cursor-1', totalItems: 2 }),
      getPage([getEdge(1)], { nextPageCursor: null, totalItems: 2 }),
    ]);

    await fetchGraphqlSearchExport(getSearchPayload({ query: 'find me', cursor: 'table-cursor' }), fetchPage);

    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(fetchPage.mock.calls.map(([payload]) => payload)).toEqual([
      {
        ...getSearchPayload(),
        query: 'find me',
        limit: GRAPHQL_EXPORT_PAGE_SIZE,
        offset: 0,
        cursor: undefined,
      },
      {
        ...getSearchPayload(),
        query: 'find me',
        limit: GRAPHQL_EXPORT_PAGE_SIZE,
        offset: 0,
        cursor: 'cursor-1',
      },
    ]);
    expect(fetchPage.mock.calls.map(([payload]) => payload.filters)).toEqual([COMMITTED_FILTER, COMMITTED_FILTER]);
  });

  it('rejects a text page that claims a next page without a cursor', async () => {
    const fetchPage = createFetchPage([getPage([getEdge(0)], { hasNextPage: true, nextPageCursor: null })]);

    await expect(fetchGraphqlSearchExport(getSearchPayload({ query: 'find me' }), fetchPage)).rejects.toThrow();
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it('makes one call and reports no truncation for an empty first response', async () => {
    const fetchPage = createFetchPage([getPage([])]);

    const response = await fetchGraphqlSearchExport(getSearchPayload({ query: '' }), fetchPage);

    expect(fetchPage).toHaveBeenCalledTimes(1);
    expect(response.searchEdges).toEqual([]);
    expect(getGraphqlSearchExportTruncation(response, 0)).toBeUndefined();
  });
});

describe('getGraphqlSearchExportTruncation', () => {
  it('returns undefined when every row was exported', () => {
    const response = getPage([getEdge(0), getEdge(1)], { totalItems: 2 });

    expect(getGraphqlSearchExportTruncation(response, 2)).toBeUndefined();
  });

  it('returns the reported total with the exported count when another page remains', () => {
    const response = getPage([getEdge(0)], { hasNextPage: true, totalItems: 4321 });

    expect(getGraphqlSearchExportTruncation(response, MAXIMUM_ITEMS_FOR_BULK_FETCHING)).toEqual({
      totalResults: 4321,
      maximumExportedResults: MAXIMUM_ITEMS_FOR_BULK_FETCHING,
    });
  });

  it('reports truncation when the total exceeds the exported count without a next page', () => {
    const response = getPage([getEdge(0)], { totalItems: 1500 });

    expect(getGraphqlSearchExportTruncation(response, MAXIMUM_ITEMS_FOR_BULK_FETCHING)).toEqual({
      totalResults: 1500,
      maximumExportedResults: MAXIMUM_ITEMS_FOR_BULK_FETCHING,
    });
  });
});
