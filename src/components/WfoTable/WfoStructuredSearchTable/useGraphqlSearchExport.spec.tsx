import { act, renderHook, waitFor } from '@testing-library/react';

import { MAXIMUM_ITEMS_FOR_BULK_FETCHING } from '@/configuration';
import type { GraphqlSearchEdge, GraphqlSearchPayload, GraphqlSearchResponse } from '@/rtk/graphqlSearch';
import { ToastTypes } from '@/types';

import { useTableCsvExport } from './useGraphqlSearchExport';

type ProductNode = {
  id: string;
  name: string;
  description: string;
};

type ProductRow = {
  name: string;
  description: string;
};

type ProductSearchPayload = GraphqlSearchPayload & {
  includeProductBlocks: boolean;
};

const mockFetchGraphqlSearchExport = jest.fn();
const mockInitiateCsvFileDownload = jest.fn();
const mockGetCsvFileNameWithDate = jest.fn((fileName: string) => `${fileName}_2026-12-07-120000.csv`);
const mockShowToastMessage = jest.fn();
const mockTranslateError = jest.fn((key: string) => `translated-${key}`);

jest.mock('next-intl', () => ({
  useTranslations:
    () =>
    (...args: Parameters<typeof mockTranslateError>) =>
      mockTranslateError(...args),
}));

jest.mock('@/hooks', () => ({ useShowToastMessage: () => ({ showToastMessage: mockShowToastMessage }) }));

// The real error helpers, so the toast text is what a rejected request really produces
jest.mock('@/rtk', () => {
  const { getErrorDetail, isRecord } = jest.requireActual<typeof import('@/rtk/utils')>('@/rtk/utils');
  return { getErrorDetail, isRecord };
});

jest.mock('@/utils', () => ({
  getCsvFileNameWithDate: (fileName: string) => mockGetCsvFileNameWithDate(fileName),
  initiateCsvFileDownload: (...args: unknown[]) => mockInitiateCsvFileDownload(...args),
}));

jest.mock('./graphqlSearchExport', () => ({
  ...jest.requireActual<typeof import('./graphqlSearchExport')>('./graphqlSearchExport'),
  fetchGraphqlSearchExport: (...args: unknown[]) => mockFetchGraphqlSearchExport(...args),
}));

const PRODUCT_TABLE_COLUMNS = {
  name: { label: 'translated-name', searchPath: 'product.name' },
  description: { label: 'translated-description', searchPath: 'product.description' },
};

const getEdge = (index: number): GraphqlSearchEdge<ProductNode> => ({
  score: index,
  matchingFields: [],
  node: { id: `id-${index}`, name: `name-${index}`, description: `description-${index}` },
});

const FULL_EXPORT_SIZE = MAXIMUM_ITEMS_FOR_BULK_FETCHING;

const getFullExport = (): GraphqlSearchResponse<ProductNode> => ({
  searchEdges: Array.from({ length: FULL_EXPORT_SIZE }, (_, index) => getEdge(index)),
  pageInfo: { hasNextPage: true, totalItems: 4321 },
  nextPageCursor: null,
});

const getSearchPayload = (): ProductSearchPayload => ({
  query: 'find me',
  limit: 5,
  offset: 0,
  columns: ['name', 'description'],
  includeProductBlocks: true,
});

const mapProductResponse = (response: GraphqlSearchResponse<ProductNode>): ProductRow[] =>
  response.searchEdges.map(({ node }) => ({ name: node.name, description: node.description }));

const fetchPage = jest.fn(async (): Promise<GraphqlSearchResponse<ProductNode>> => ({
  searchEdges: [],
  pageInfo: { hasNextPage: false, totalItems: 0 },
  nextPageCursor: null,
}));

const renderTableCsvExportHook = () =>
  renderHook(() =>
    useTableCsvExport<ProductRow, ProductSearchPayload, ProductNode>({
      searchPayload: getSearchPayload(),
      fetchPage,
      mapResponse: mapProductResponse,
      tableColumns: PRODUCT_TABLE_COLUMNS,
      fileName: 'Products',
    }),
  );

const runExport = async (exportData: () => Promise<void>) => {
  await act(async () => {
    await exportData();
  });
};

const getDownloadedRows = (callIndex = 0) => mockInitiateCsvFileDownload.mock.calls[callIndex][0] as ProductRow[];

describe('useTableCsvExport', () => {
  beforeEach(() => {
    // resetMocks clears implementations between tests, so the date suffix and translation text are restored here.
    mockGetCsvFileNameWithDate.mockImplementation((fileName: string) => `${fileName}_2026-12-07-120000.csv`);
    mockTranslateError.mockImplementation((key: string) => `translated-${key}`);
  });

  it('exports the committed payload through the shared fetcher and resets the loading state', async () => {
    let resolveExport: (response: GraphqlSearchResponse<ProductNode>) => void = () => undefined;
    mockFetchGraphqlSearchExport.mockReturnValue(
      new Promise<GraphqlSearchResponse<ProductNode>>((resolve) => {
        resolveExport = resolve;
      }),
    );
    const { result } = renderTableCsvExportHook();
    expect(result.current.isExporting).toBe(false);

    act(() => {
      void result.current.exportData();
    });

    await waitFor(() => expect(result.current.isExporting).toBe(true));

    await act(async () => {
      resolveExport({
        searchEdges: [getEdge(0)],
        pageInfo: { hasNextPage: false, totalItems: 1 },
        nextPageCursor: null,
      });
    });

    expect(mockFetchGraphqlSearchExport).toHaveBeenCalledWith(getSearchPayload(), fetchPage);
    await waitFor(() => expect(result.current.isExporting).toBe(false));
  });

  it('does not download when the combined response has no rows', async () => {
    mockFetchGraphqlSearchExport.mockResolvedValue({
      searchEdges: [],
      pageInfo: { hasNextPage: false, totalItems: 0 },
      nextPageCursor: null,
    });
    const { result } = renderTableCsvExportHook();

    await runExport(result.current.exportData);

    expect(mockInitiateCsvFileDownload).not.toHaveBeenCalled();
    expect(mockShowToastMessage).not.toHaveBeenCalled();
    expect(result.current.isExporting).toBe(false);
  });

  it('warns about truncation and still downloads the maximum exported rows', async () => {
    mockFetchGraphqlSearchExport.mockResolvedValue(getFullExport());
    const { result } = renderTableCsvExportHook();

    await runExport(result.current.exportData);

    expect(mockShowToastMessage).toHaveBeenCalledWith(
      ToastTypes.ERROR,
      'translated-notAllResultsExported',
      'translated-notAllResultsExportedTitle',
    );
    expect(mockTranslateError).toHaveBeenCalledWith('notAllResultsExported', {
      totalResults: 4321,
      maximumExportedResults: FULL_EXPORT_SIZE,
    });
    expect(mockGetCsvFileNameWithDate).toHaveBeenCalledWith('Products');
    expect(mockInitiateCsvFileDownload).toHaveBeenCalledTimes(1);
    expect(getDownloadedRows()).toHaveLength(FULL_EXPORT_SIZE);
    expect(getDownloadedRows()[0]).toEqual({
      'translated-name': 'name-0',
      'translated-description': 'description-0',
    });
    expect(getDownloadedRows()[FULL_EXPORT_SIZE - 1]).toEqual({
      'translated-name': `name-${FULL_EXPORT_SIZE - 1}`,
      'translated-description': `description-${FULL_EXPORT_SIZE - 1}`,
    });
    expect(mockInitiateCsvFileDownload).toHaveBeenCalledWith(
      expect.any(Array),
      ['translated-name', 'translated-description'],
      'Products_2026-12-07-120000.csv',
    );
  });

  it('reports a REST API error detail and does not download', async () => {
    mockFetchGraphqlSearchExport.mockRejectedValue({ status: 500, data: { detail: 'api error detail' } });
    const { result } = renderTableCsvExportHook();

    await runExport(result.current.exportData);

    expect(mockShowToastMessage).toHaveBeenCalledWith(
      ToastTypes.ERROR,
      'api error detail',
      'translated-exportFailedTitle',
    );
    expect(mockInitiateCsvFileDownload).not.toHaveBeenCalled();
    expect(result.current.isExporting).toBe(false);
  });

  it('reports the messages of the GraphQL errors the base query rejects with', async () => {
    mockFetchGraphqlSearchExport.mockRejectedValue([
      { message: 'Not allowed to search', extensions: {} },
      { message: 'Index unavailable', extensions: {} },
    ]);
    const { result } = renderTableCsvExportHook();

    await runExport(result.current.exportData);

    expect(mockShowToastMessage).toHaveBeenCalledWith(
      ToastTypes.ERROR,
      'Not allowed to search\nIndex unavailable',
      'translated-exportFailedTitle',
    );
    expect(mockInitiateCsvFileDownload).not.toHaveBeenCalled();
    expect(result.current.isExporting).toBe(false);
  });

  it('reports a local error message, including a missing cursor, and resets the loading state', async () => {
    mockFetchGraphqlSearchExport.mockRejectedValue(new Error('The search returned a next page without a cursor.'));
    const { result } = renderTableCsvExportHook();

    await runExport(result.current.exportData);

    expect(mockShowToastMessage).toHaveBeenCalledWith(
      ToastTypes.ERROR,
      'The search returned a next page without a cursor.',
      'translated-exportFailedTitle',
    );
    expect(mockInitiateCsvFileDownload).not.toHaveBeenCalled();
    expect(result.current.isExporting).toBe(false);
  });

  it('writes an empty cell for a selected column the row does not carry', async () => {
    mockFetchGraphqlSearchExport.mockResolvedValue({
      searchEdges: [getEdge(0)],
      pageInfo: { hasNextPage: false, totalItems: 1 },
      nextPageCursor: null,
    });
    const { result } = renderHook(() =>
      useTableCsvExport<Partial<ProductRow>, ProductSearchPayload, ProductNode>({
        searchPayload: getSearchPayload(),
        fetchPage,
        mapResponse: () => [{ name: 'name-0' }],
        tableColumns: PRODUCT_TABLE_COLUMNS,
        fileName: 'Products',
      }),
    );

    await runExport(result.current.exportData);

    expect(mockInitiateCsvFileDownload).toHaveBeenCalledWith(
      [{ 'translated-name': 'name-0', 'translated-description': undefined }],
      ['translated-name', 'translated-description'],
      'Products_2026-12-07-120000.csv',
    );
    expect(Object.keys(getDownloadedRows()[0])).toEqual(['translated-name', 'translated-description']);
  });
});

type ColumnRow = {
  id: string;
  name: string;
  description: string;
  nested: { name: string }[];
  score?: number;
};

// The table columns in their table order. nested has no search path: the search selects it through an include flag.
const COLUMN_TABLE_COLUMNS = {
  id: { label: 'translated-id', searchPath: 'row.id' },
  name: { label: 'translated-name', searchPath: 'row.name' },
  description: { label: 'translated-description', searchPath: 'row.description' },
  nested: { label: 'translated-nested', renderCsv: () => 'a: b' },
  score: { label: 'translated-score' },
};

const COLUMN_ROW: ColumnRow = { id: 'id-0', name: 'name-0', description: 'description-0', nested: [], score: 3 };

describe('useTableCsvExport columns', () => {
  beforeEach(() => {
    mockGetCsvFileNameWithDate.mockImplementation((fileName: string) => `${fileName}_2026-12-07-120000.csv`);
    mockTranslateError.mockImplementation((key: string) => `translated-${key}`);
    mockFetchGraphqlSearchExport.mockResolvedValue({
      searchEdges: [getEdge(0)],
      pageInfo: { hasNextPage: false, totalItems: 1 },
      nextPageCursor: null,
    });
  });

  const getExportedHeaders = async (
    payloadColumns: string[],
    options: {
      tableColumns?: Parameters<
        typeof useTableCsvExport<ColumnRow, ProductSearchPayload, ProductNode>
      >[0]['tableColumns'];
      hiddenColumns?: (keyof ColumnRow)[];
    } = {},
  ) => {
    const { result } = renderHook(() =>
      useTableCsvExport<ColumnRow, ProductSearchPayload, ProductNode>({
        searchPayload: { ...getSearchPayload(), columns: payloadColumns },
        fetchPage,
        mapResponse: () => [COLUMN_ROW],
        tableColumns: options.tableColumns ?? COLUMN_TABLE_COLUMNS,
        hiddenColumns: options.hiddenColumns,
        fileName: 'Rows',
      }),
    );

    await runExport(result.current.exportData);

    return mockInitiateCsvFileDownload.mock.calls[0]?.[1] as string[] | undefined;
  };

  it.each([
    {
      name: 'follows the order of the configured table columns, not the order of the payload',
      payloadColumns: ['description', 'name', 'id'],
      expected: ['translated-id', 'translated-name', 'translated-description', 'translated-nested'],
    },
    {
      name: 'only exports the columns with a search path that the committed payload selected',
      payloadColumns: ['name', 'id'],
      expected: ['translated-id', 'translated-name', 'translated-nested'],
    },
    {
      name: 'exports a column without a search path when it is visible, whatever the payload selected',
      payloadColumns: [],
      expected: ['translated-nested'],
    },
    {
      name: 'leaves hidden columns out',
      payloadColumns: ['id', 'name'],
      options: { hiddenColumns: ['id', 'nested'] as (keyof ColumnRow)[] },
      expected: ['translated-name'],
    },
    {
      name: 'never exports score, which is a property of a hit and not a column',
      payloadColumns: ['score', 'name'],
      expected: ['translated-name', 'translated-nested'],
    },
    {
      name: 'exports a column without a search path and without a renderCsv',
      payloadColumns: ['name'],
      options: {
        tableColumns: { name: COLUMN_TABLE_COLUMNS.name, description: { label: 'translated-description' } },
      },
      expected: ['translated-name', 'translated-description'],
    },
    {
      name: 'falls back to the property name when the table has no label for a column',
      payloadColumns: ['name'],
      options: { tableColumns: { name: { searchPath: 'row.name' } } },
      expected: ['name'],
    },
  ])('$name', async ({ payloadColumns, options, expected }) => {
    expect(await getExportedHeaders(payloadColumns, options)).toEqual(expected);
  });

  it.each([
    {
      id: 'with a renderCsv',
      column: { label: 'translated-description', renderCsv: () => 'rendered' },
      expected: 'rendered',
    },
    { id: 'without a renderCsv', column: { label: 'translated-description' }, expected: 'description-0' },
  ])('writes a column without a search path $id', async ({ column, expected }) => {
    await getExportedHeaders(['name'], {
      tableColumns: { name: COLUMN_TABLE_COLUMNS.name, description: column },
    });

    expect(mockInitiateCsvFileDownload.mock.calls[0][0]).toEqual([
      { 'translated-name': 'name-0', 'translated-description': expected },
    ]);
  });
});
