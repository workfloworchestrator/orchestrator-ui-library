import { MAXIMUM_ITEMS_FOR_BULK_FETCHING } from '@/configuration';
import type { GraphqlSearchPayload, GraphqlSearchResponse } from '@/rtk/graphqlSearch';

// GraphQL limits a search request to 100 rows
export const GRAPHQL_EXPORT_PAGE_SIZE = 100;

export type GraphqlSearchPageFetcher<Payload extends GraphqlSearchPayload, Node> = (
  payload: Payload,
) => Promise<GraphqlSearchResponse<Node>>;

const toExportRequestPayload = <Payload extends GraphqlSearchPayload>(
  searchPayload: Payload,
  requestIndex: number,
  cursor?: string,
): Payload => ({
  ...searchPayload,
  limit: GRAPHQL_EXPORT_PAGE_SIZE,
  // A text query pages with a cursor and keeps the offset at 0, a structured search pages with the offset.
  offset: searchPayload.query ? 0 : requestIndex * GRAPHQL_EXPORT_PAGE_SIZE,
  cursor,
});

const hasMorePages = <Node>(response: GraphqlSearchResponse<Node>, exportedCount: number) =>
  response.pageInfo.hasNextPage && response.searchEdges.length > 0 && exportedCount < MAXIMUM_ITEMS_FOR_BULK_FETCHING;

// A text page that announces a next page must supply the cursor to reach it. Without one the export would loop
// on the same page, so the caller reports the error instead of downloading a partial file.
const getContinuationCursor = <Node>(response: GraphqlSearchResponse<Node>): string => {
  if (!response.nextPageCursor) {
    throw new Error('The search returned a next page without a cursor.');
  }
  return response.nextPageCursor;
};

export const fetchGraphqlSearchExport = async <Payload extends GraphqlSearchPayload, Node>(
  searchPayload: Payload,
  fetchPage: GraphqlSearchPageFetcher<Payload, Node>,
): Promise<GraphqlSearchResponse<Node>> => {
  const getRequestPayload = (requestIndex: number, cursor?: string): Payload =>
    toExportRequestPayload(searchPayload, requestIndex, cursor);

  const getNextCursor = (response: GraphqlSearchResponse<Node>) =>
    searchPayload.query ? getContinuationCursor(response) : undefined;

  const firstResponse = await fetchPage(getRequestPayload(0));

  if (!hasMorePages(firstResponse, firstResponse.searchEdges.length)) {
    return firstResponse;
  }

  const collectPage = async (
    requestIndex: number,
    cursor: string | undefined,
    collectedEdges: GraphqlSearchResponse<Node>['searchEdges'],
  ): Promise<GraphqlSearchResponse<Node>> => {
    const response = await fetchPage(getRequestPayload(requestIndex, cursor));

    const searchEdges = [...collectedEdges, ...response.searchEdges];

    if (!hasMorePages(response, searchEdges.length)) {
      return { ...response, searchEdges };
    }

    return collectPage(requestIndex + 1, getNextCursor(response), searchEdges);
  };

  return collectPage(1, getNextCursor(firstResponse), firstResponse.searchEdges);
};

export const getGraphqlSearchExportTruncation = <Node>(response: GraphqlSearchResponse<Node>, exportedCount: number) =>
  response.pageInfo.hasNextPage || response.pageInfo.totalItems > exportedCount ?
    { totalResults: response.pageInfo.totalItems, maximumExportedResults: exportedCount }
  : undefined;
