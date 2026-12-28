import React from 'react';

import { render } from '@testing-library/react';

import type { ResourceTypeListSearchResponse } from '@/rtk/endpoints/metadata/resourceTypes';
import { SortOrder } from '@/types';

import type { ResourceTypeListItem } from './WfoResourceTypesPage';
import { WfoResourceTypesPage } from './WfoResourceTypesPage';

let mockCsvExportOptions:
  { tableColumns: Record<string, { renderCsv?: (value: unknown, row: unknown) => unknown }> } | undefined;

const mockSearchState = {
  committedQueryString: '',
  committedFilterString: '',
  committedRuleGroup: false,
  retrieverType: 'auto',
  dataSorting: { field: 'resourceType' as const, sortOrder: SortOrder.ASC },
  pageSize: 10,
  cursor: undefined,
  isSearchBlocked: false,
  queryString: '',
  filterString: '',
  queryBuilderRuleGroup: false,
  isValidFilterString: true,
  hiddenColumns: [] as (keyof ResourceTypeListItem)[],
  setHiddenColumns: () => undefined,
  initPageSize: () => undefined,
  onChangeQueryString: () => undefined,
  onSearchQueryString: () => undefined,
  handleApplyFilter: () => undefined,
  onUpdateRetrieverType: () => undefined,
  onUpdateQueryBuilder: () => undefined,
  onUpdateFilterString: () => undefined,
  onUpdateDataSorting: () => undefined,
  onUpdatePageSize: () => undefined,
  pageIndex: 0,
  loadedPageCount: 1,
  showPage: () => undefined,
  onShowNextPage: () => undefined,
};

jest.mock('@elastic/eui', () => {
  const Container = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return {
    EuiBadgeGroup: Container,
    EuiCopy: ({ children }: { children?: (copy: () => void) => React.ReactNode }) => <>{children?.(() => undefined)}</>,
    EuiFlexGroup: Container,
    EuiFlexItem: Container,
    EuiTab: () => null,
    EuiTabs: Container,
    EuiText: Container,
    EuiTextColor: Container,
  };
});

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

jest.mock('next/router', () => ({ useRouter: () => ({ push: () => undefined }) }));

jest.mock('use-query-params', () => ({
  StringParam: {},
  withDefault: (_parameter: unknown, defaultValue: unknown) => defaultValue,
  useQueryParam: (_name: string, defaultValue: unknown) => [defaultValue, () => undefined],
}));

const mockThemeValue: object = new Proxy(
  { toString: () => '' },
  { get: (_target, property) => (property === 'toString' ? () => '' : mockThemeValue) },
);

jest.mock('@/hooks', () => ({
  useStoredTableConfig: () => () => undefined,
  useWithOrchestratorTheme: () => new Proxy({}, { get: () => () => mockThemeValue }),
  useOrchestratorTheme: () => mockThemeValue,
  useShowToastMessage: () => ({ showToastMessage: () => undefined }),
}));

jest.mock('@/rtk', () => ({
  orchestratorApi: { injectEndpoints: () => ({}) },
  useGetResourceTypeListSearchQuery: () => ({
    data: {
      searchEdges: [],
      pageInfo: { hasNextPage: false, totalItems: 0 },
      nextPageCursor: null,
    } satisfies ResourceTypeListSearchResponse,
    error: undefined,
    isFetching: false,
  }),
  useUpdateResourceTypeMutation: () => [() => undefined],
  useLazyGetResourceTypeListSearchQuery: () => [() => ({ unwrap: () => Promise.resolve(undefined) })],
  mapRtkErrorToWfoError: () => undefined,
  getErrorDetail: () => undefined,
}));

jest.mock('@/rtk/endpoints/settings', () => ({
  useGetEnvironmentVariablesQuery: () => ({ data: { fieldsPath: [] } }),
}));

jest.mock('@/theme', () => ({
  getStyles: () => ({}),
  useWithOrchestratorTheme: () => new Proxy({}, { get: () => () => ({}) }),
  useOrchestratorTheme: () => new Proxy({}, { get: () => () => ({}) }),
  useOrchestratorThemeMods: () => ({}),
}));

jest.mock('@/components/WfoMetadata/WfoMetadataDescriptionField', () => ({ WfoMetadataDescriptionField: () => null }));
jest.mock('@/components/WfoSubscription/WfoConfidenceScore', () => ({ WfoConfidenceScore: () => null }));
jest.mock('@/components/WfoSubscription/WfoMatchingFields', () => ({ renderMatchingFields: () => null }));

jest.mock('@/components/WfoBadges/WfoProductBlockBadge/WfoProductBlockBadge', () => ({
  WfoProductBlockBadge: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

jest.mock('@/components/WfoTable/WfoStructuredSearchTable/utils', () => ({
  ...jest.requireActual('@/components/WfoTable/WfoStructuredSearchTable/utils'),
  getSearchPathToPropertyMap: () => new Map<string, keyof ResourceTypeListItem>(),
  parseRuleGroupToFilters: () => undefined,
}));

jest.mock('@/components/WfoTable/WfoStructuredSearchTable', () => {
  return {
    WfoRowDetails: () => null,
    useTableCsvExport: (options: NonNullable<typeof mockCsvExportOptions>) => {
      mockCsvExportOptions = options;
      return { exportData: () => Promise.resolve(), isExporting: false };
    },
  };
});

jest.mock('@/components/WfoTable', () => {
  return {
    WfoFirstPartUUID: ({ UUID }: { UUID: string }) => <span>{UUID}</span>,
    WfoStructuredSearchTable: () => null,
    useStructuredSearchState: () => mockSearchState,
  };
});

jest.mock('@/components/WfoTable/WfoTable', () => ({ ColumnType: { DATA: 'DATA' } }));

jest.mock('@/components/WfoTable/WfoTable/utils', () => ({
  mapSortableAndFilterableValuesToTableColumnConfig: (config: unknown) => config,
}));

jest.mock('./WfoMetadataPageLayout', () => ({
  WfoMetadataPageLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

describe('WfoResourceTypesPage csv export', () => {
  beforeEach(() => {
    mockCsvExportOptions = undefined;
  });

  it('writes the product blocks of a resource type as id and name pairs', () => {
    render(<WfoResourceTypesPage />);

    const renderCsv = mockCsvExportOptions?.tableColumns.productBlocks?.renderCsv;

    expect(
      renderCsv?.(
        [
          { productBlockId: 'id-1', name: 'block 1' },
          { productBlockId: 'id-2', name: 'block 2' },
        ],
        {},
      ),
    ).toBe('id-1: block 1 - id-2: block 2');
  });

  it('writes an empty cell for a resource type without product blocks', () => {
    render(<WfoResourceTypesPage />);

    expect(mockCsvExportOptions?.tableColumns.productBlocks?.renderCsv?.([], {})).toBe('');
  });
});
