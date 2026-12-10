import React from 'react';

import { render } from '@testing-library/react';

import type { SubscriptionSearchListItem, WfoStructuredSearchTableProps } from '@/components';
import type { useTableCsvExport } from '@/components/WfoTable/WfoStructuredSearchTable';
import type { SubscriptionListSearchPayload, SubscriptionListSearchResponse } from '@/rtk/endpoints/subscriptionList';
import { SortOrder } from '@/types';

import { WfoSubscriptionsListPage } from './WfoSubscriptionsListPage';

let mockTableProps: WfoStructuredSearchTableProps<SubscriptionSearchListItem> | undefined;
const mockUseStructuredSearchState = jest.fn();
const mockGetStoredTableConfig = jest.fn(() => undefined);
const mockUseTableCsvExport = jest.fn();
const mockExportData = jest.fn();

jest.mock('@elastic/eui', () => ({ EuiSpacer: () => null }));

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

jest.mock('use-query-params', () => ({
  StringParam: {},
  withDefault: (_parameter: unknown, defaultValue: unknown) => defaultValue,
  useQueryParam: (_name: string, defaultValue: unknown) => [defaultValue, jest.fn()],
}));

jest.mock('@/hooks', () => ({ useStoredTableConfig: () => mockGetStoredTableConfig }));

// The generic export hook is tested in its own spec, so the page test only captures what it is handed
jest.mock('@/components/WfoTable/WfoStructuredSearchTable', () => ({
  WfoRowDetails: () => null,
  useTableCsvExport: (...args: unknown[]) => mockUseTableCsvExport(...args),
}));

jest.mock('@/rtk/endpoints/settings', () => ({ useGetEnvironmentVariablesQuery: jest.fn() }));

const mockSearchResponse: SubscriptionListSearchResponse = {
  searchEdges: [
    {
      score: 3,
      matchingFields: [],
      node: {
        subscriptionId: 'subscription-id',
        description: 'A subscription',
        startDate: '2026-01-01T00:00:00.000Z',
        product: { name: 'product' },
        customer: { fullname: 'Customer' },
      },
    },
  ],
  pageInfo: { hasNextPage: false, totalItems: 1 },
  nextPageCursor: null,
};

jest.mock('@/rtk', () => ({
  useGetSubscriptionListSearchQuery: () => ({
    data: mockSearchResponse,
    error: undefined,
    isFetching: false,
    endpointName: 'subscriptionList',
  }),
  useLazyGetSubscriptionListSearchQuery: () => [jest.fn()],
}));

jest.mock('@/components', () => ({
  ...jest.requireActual('@/components/WfoSubscriptionsList/subscriptionListTabs'),
  WfoContentHeader: () => null,
  WfoDateTime: () => null,
  WfoFilterTabs: () => null,
  WfoFirstPartUUID: () => null,
  WfoInlineJson: () => null,
  WfoInsyncIcon: () => null,
  WfoJsonCodeBlock: () => null,
  WfoStructuredSearchTable: (props: WfoStructuredSearchTableProps<SubscriptionSearchListItem>) => {
    mockTableProps = props;
    return null;
  },
  WfoSubscriptionActions: () => null,
  WfoSubscriptionNoteEdit: () => null,
  WfoSubscriptionStatusBadge: () => null,
  WfoTitleWithWebsocketBadge: () => null,
  useStructuredSearchState: () => mockUseStructuredSearchState(),
}));

const getDefaultSearchState = () => ({
  committedQueryString: 'fibre',
  committedFilterString: 'subscription.status == "active"',
  committedRuleGroup: false,
  retrieverType: 'auto',
  dataSorting: { field: 'startDate', sortOrder: SortOrder.DESC },
  pageSize: 10,
  cursor: undefined,
  isSearchBlocked: false,
  queryString: '',
  filterString: '',
  queryBuilderRuleGroup: false,
  isValidFilterString: true,
  hiddenColumns: [] as (keyof SubscriptionSearchListItem)[],
  setHiddenColumns: jest.fn(),
  initPageSize: jest.fn(),
  onChangeQueryString: jest.fn(),
  onSearchQueryString: jest.fn(),
  handleApplyFilter: jest.fn(),
  onUpdateRetrieverType: jest.fn(),
  onUpdateQueryBuilder: jest.fn(),
  onUpdateFilterString: jest.fn(),
  onUpdateDataSorting: jest.fn(),
  onUpdatePageSize: jest.fn(),
  resetPage: jest.fn(),
  pageIndex: 0,
  loadedPageCount: 1,
  showPage: jest.fn(),
  onShowNextPage: jest.fn(),
});

// resetMocks clears the module mock implementations between tests, so each test sets them up again
const setExports = () => {
  mockUseStructuredSearchState.mockImplementation(getDefaultSearchState);
  mockUseTableCsvExport.mockImplementation(() => ({ exportData: mockExportData, isExporting: false }));
};

type SubscriptionExportOptions = Parameters<typeof useTableCsvExport>[0];

const getExportOptions = () => mockUseTableCsvExport.mock.calls[0]?.[0] as SubscriptionExportOptions;

const getExportArguments = () => {
  const options = getExportOptions();

  return {
    searchPayload: options.searchPayload as SubscriptionListSearchPayload,
    tableColumns: options.tableColumns as Record<string, { label: string }>,
    hiddenColumns: options.hiddenColumns,
  };
};

describe('WfoSubscriptionsListPage table column configuration', () => {
  beforeEach(() => {
    mockTableProps = undefined;
    setExports();
  });

  it('uses app-provided search paths for customer columns', () => {
    render(
      <WfoSubscriptionsListPage
        overrideDefaultTableColumns={(config) => ({
          ...config,
          'customer.fullname': {
            ...config['customer.fullname']!,
            searchPath: 'subscription.customer_name',
          },
        })}
      />,
    );

    expect(mockTableProps?.getColumnSearchFieldName?.('customer.fullname')).toBe('subscription.customer_name');
  });

  it('leaves customer search paths unset by default', () => {
    render(<WfoSubscriptionsListPage />);

    expect(mockTableProps?.getColumnSearchFieldName?.('customer.fullname')).toBe('');
  });
});

describe('WfoSubscriptionsListPage export', () => {
  beforeEach(() => {
    mockTableProps = undefined;
    setExports();
  });

  it('hands the committed payload of the table to the export unchanged', () => {
    render(<WfoSubscriptionsListPage />);

    const { searchPayload } = getExportArguments();

    expect(searchPayload).toEqual({
      query: 'fibre',
      limit: 10,
      offset: 0,
      columns: [
        'subscriptionId',
        'description',
        'status',
        'insync',
        'product.name',
        'product.tag',
        'startDate',
        'endDate',
        'note',
        'metadata',
      ],
      order_by: { element: 'subscription.start_date', direction: 'desc' },
      filters: {
        bool: {
          should: [{ term: { 'subscription.status': 'active' } }],
        },
      },
    });
  });

  it('hands the canonic mapper of its rows to the export', () => {
    render(<WfoSubscriptionsListPage />);

    const mapResponse = getExportOptions().mapResponse as (
      response: SubscriptionListSearchResponse,
    ) => SubscriptionSearchListItem[];

    expect(mapResponse(mockSearchResponse)).toEqual(mockTableProps?.data);
  });

  it('exports in the order of the configured table columns', () => {
    render(
      <WfoSubscriptionsListPage
        overrideDefaultTableColumns={(config) => ({
          note: config.note!,
          subscriptionId: config.subscriptionId!,
          description: config.description!,
          ...config,
        })}
      />,
    );

    const { searchPayload, tableColumns } = getExportArguments();

    expect(Object.keys(tableColumns).slice(0, 3)).toEqual(['note', 'subscriptionId', 'description']);
    expect(searchPayload.columns.slice(0, 3)).toEqual(['note', 'subscriptionId', 'description']);
  });
});
