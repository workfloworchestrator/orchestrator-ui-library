import React from 'react';

import { render } from '@testing-library/react';

import type { SubscriptionSearchListItem, WfoStructuredSearchTableProps } from '@/components';
import { SortOrder } from '@/types';

import { WfoSubscriptionsListPage } from './WfoSubscriptionsListPage';

let mockTableProps: WfoStructuredSearchTableProps<SubscriptionSearchListItem> | undefined;
const mockUseStructuredSearchState = jest.fn();
const mockGetStoredTableConfig = jest.fn(() => undefined);

jest.mock('@elastic/eui', () => ({ EuiSpacer: () => null }));

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

jest.mock('use-query-params', () => ({
  StringParam: {},
  withDefault: (_parameter: unknown, defaultValue: unknown) => defaultValue,
  useQueryParam: (_name: string, defaultValue: unknown) => [defaultValue, jest.fn()],
}));

jest.mock('@/hooks', () => ({ useStoredTableConfig: () => mockGetStoredTableConfig }));

jest.mock('@/components/WfoTable/WfoStructuredSearchTable', () => ({ WfoRowDetails: () => null }));

jest.mock('@/rtk/endpoints/settings', () => ({ useGetEnvironmentVariablesQuery: jest.fn() }));

jest.mock('@/rtk', () => ({
  useGetSubscriptionListSearchQuery: () => ({
    data: undefined,
    error: undefined,
    isFetching: false,
    endpointName: 'subscriptionList',
  }),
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
  useSearchExport: () => ({ exportData: jest.fn(), isExporting: false }),
  useStructuredSearchState: () => mockUseStructuredSearchState(),
}));

describe('WfoSubscriptionsListPage table column configuration', () => {
  beforeEach(() => {
    mockTableProps = undefined;
    mockUseStructuredSearchState.mockReturnValue({
      committedQueryString: '',
      committedFilterString: '',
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
      hiddenColumns: [],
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
