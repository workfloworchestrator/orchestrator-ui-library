import React, { useEffect, useState } from 'react';
import type { RuleGroupType } from 'react-querybuilder';

import { useTranslations } from 'next-intl';

import { EuiButton, EuiFlexGroup, EuiFlexItem, EuiSpacer } from '@elastic/eui';

import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_PAGE_SIZES,
  TableColumnKeys,
  TableSettingsConfig,
  TableSettingsModal,
  WfoDataSearch,
  WfoDataSorting,
  WfoErrorWithMessage,
  WfoInformationModal,
  WfoMenuModalHost,
  clearTableConfigFromLocalStorage,
  getTableSettingsColumns,
  setTableConfigToLocalStorage,
} from '@/components';
import { WfoAskAgentButton } from '@/components/WfoAgentChat/WfoAskAgentButton';
import {
  WfoTableControlColumnConfig,
  WfoTableControlColumnConfigItem,
  WfoTableDataColumnConfigItem,
} from '@/components/WfoTable/WfoTable';
import { useWithOrchestratorTheme } from '@/hooks';
import { WfoGraphqlError } from '@/rtk';
import { EntityKind, RetrieverType } from '@/types';
import { getDefaultTableConfig } from '@/utils';

import { getRowActionsColumn } from '../WfoRowActionsColumn';
import { Pagination, WfoTable, WfoTableProps } from '../WfoTable';
import { WfoBulkEditToolbar } from './WfoBulkEditToolbar';
import { WfoFilterBuilder } from './WfoFilterBuilder';
import { WfoRowDetails } from './WfoRowDetails';
import { WfoSearchFieldWithActions } from './WfoSearchFieldWithActions';
import { WfoSearchHelpModal } from './WfoSearchHelpModal';
import { WfoStructuredSearchTableOptionsMenu } from './WfoStructuredSearchTableOptionsMenu';
import { getWfoStructuredSearchTableStyles } from './styles';
import { useBulkEdit } from './useBulkEdit';
import { useBuildColumnFilter } from './utils';

export type WfoStructuredSearchTableDataColumnConfigItem<
  T extends object,
  Property extends keyof T,
> = WfoTableDataColumnConfigItem<T, Property> & {
  renderDetails?: (cellValue: T[Property], row: T) => React.ReactNode;
  excludeFromDetails?: boolean;
  // Path of the column in the search API (e.g. 'process.workflow_name'). Used by lists that request
  // only the visible columns; columns without a path (e.g. score) are not requested.
  searchPath?: string;
  clipboardText?: (cellValue: T[Property], row: T) => string;
  renderCsv?: (cellValue: T[Property], row: T) => string;
};
export type WfoStructuredSearchTableDataColumnConfig<T extends object> = {
  [Property in keyof T]: WfoStructuredSearchTableDataColumnConfigItem<T, Property> | WfoTableControlColumnConfigItem<T>;
};
export type WfoStructuredSearchTableColumnConfig<T extends object> = Partial<
  WfoTableControlColumnConfig<T> | WfoStructuredSearchTableDataColumnConfig<T>
>;
export type SearchParams = {
  queryString?: string | false;
  retrieverType?: RetrieverType;
  ruleGroup?: RuleGroupType | false;
  limit?: number;
  sortBy?: {
    field: string;
    sortOrder: string;
  };
};

export type WfoBulkEditActionsProps<T extends object> = {
  selectedRows: T[];
  clearSelection: () => void;
};

export type WfoStructuredSearchTableBulkEditConfiguration<T extends object> = {
  uniqueRowId: keyof T;
  // Actions on the selected rows, rendered next to the select all button
  renderActions?: (bulkEditActionsProps: WfoBulkEditActionsProps<T>) => React.ReactNode;
};

export type WfoStructuredSearchTableProps<T extends object> = Omit<
  WfoTableProps<T>,
  'columnConfig' | 'onUpdateDataSearch'
> & {
  tableColumnConfig: WfoStructuredSearchTableColumnConfig<T>;
  rowExpandingConfiguration: WfoTableProps<T>['rowExpandingConfiguration'];
  defaultHiddenColumns?: TableColumnKeys<T>;
  additionalHiddenColumns?: TableColumnKeys<T>;
  // Called with the columns the user has hidden, e.g. to only request the visible columns from the backend
  onHiddenColumnsChange?: (hiddenColumns: TableColumnKeys<T>) => void;
  nonEditableColumns?: TableColumnKeys<T>;
  defaultAdvancedNestedSearch?: boolean;
  queryString?: string;
  localStorageKey: string;
  detailModalTitle?: string;
  // Custom content for the row details modal. Defaults to the table row.
  renderRowDetails?: (row: T) => React.ReactNode;
  exportDataIsLoading?: boolean;
  error?: WfoGraphqlError[];
  onChangeQueryString: (queryString: string) => void;
  onSearchQueryString: (queryString: string) => void;
  pageIndex: number;
  onChangePage: (pageIndex: number) => void;
  onShowNextPage: () => void;
  paginationMode: 'offset' | 'cursor';
  loadedPageCount: number;
  onUpdateDataSorting: (updateSorting: WfoDataSorting<T>) => void;
  // Resolves a column key to its search field path (e.g. "status" -> "subscription.status"), used
  // when a column header search adds a condition to the filter query.
  getColumnSearchFieldName?: (field: keyof T) => string;
  onExportData?: () => void;
  retrieverType: RetrieverType;
  onUpdateRetrieverType: (newRetrieverType: RetrieverType) => void;
  filterString?: string;
  onUpdateFilterString: (filterString: string) => void;
  isValidFilterString?: boolean;
  queryBuilderRuleGroup?: RuleGroupType;
  onUpdateQueryBuilder: (ruleGroup: RuleGroupType | false) => void;
  handleSearch: (searchParams?: SearchParams) => void;
  pageSize: number;
  setPageSize: (updatedPageSize: number) => void;
  totalItems: number | false;
  hasNextPage: boolean;
  bulkEditConfiguration?: WfoStructuredSearchTableBulkEditConfiguration<T>;
  entityKind: EntityKind;
  // Items for the row's "..." menu (WfoMenuItem, WfoMenuSeparator), after "View details"
  renderRowActions?: (row: T) => React.ReactNode;
  /** Shows the "ask the agent" button next to the search field: for a page's main list, not a table in a detail tab. */
  showAskAgent?: boolean;
};

export const WfoStructuredSearchTable = <T extends object>({
  tableColumnConfig,
  defaultHiddenColumns = [],
  additionalHiddenColumns = [],
  onHiddenColumnsChange,
  nonEditableColumns = [],
  defaultAdvancedNestedSearch = false,
  queryString,
  localStorageKey,
  detailModalTitle = 'Details',
  renderRowDetails,
  exportDataIsLoading,
  error,
  onChangeQueryString,
  onSearchQueryString,
  pageIndex,
  onChangePage,
  onShowNextPage,
  paginationMode,
  loadedPageCount,
  onExportData,
  retrieverType,
  onUpdateRetrieverType,
  filterString,
  onUpdateFilterString,
  isValidFilterString,
  queryBuilderRuleGroup,
  onUpdateQueryBuilder,
  onUpdateDataSorting,
  getColumnSearchFieldName,
  handleSearch,
  pageSize,
  setPageSize,
  totalItems,
  rowExpandingConfiguration,
  dataSorting,
  hasNextPage,
  bulkEditConfiguration,
  entityKind,
  renderRowActions,
  showAskAgent = false,
  data,
  isLoading,
  ...tableProps
}: WfoStructuredSearchTableProps<T>) => {
  const { toggleButtonStyles, nextPageButtonStyle } = useWithOrchestratorTheme(getWfoStructuredSearchTableStyles);
  const [userHiddenColumns, setUserHiddenColumns] = useState<TableColumnKeys<T>>(defaultHiddenColumns);
  const hiddenColumns = [...userHiddenColumns, ...additionalHiddenColumns];
  const [isFilterBuilderVisible, setIsFilterBuilderVisible] = useState(false);
  const [showTableSettingsModal, setShowTableSettingsModal] = useState(false);
  const [rowDetailModalData, setRowDetailModalData] = useState<T | undefined>(undefined);
  const [showInformationModal, setShowInformationModal] = useState(false);
  const [advancedNestedSearch, setAdvancedNestedSearch] = useState(defaultAdvancedNestedSearch);
  const t = useTranslations('common');
  const { buildColumnFilter } = useBuildColumnFilter<T>(tableColumnConfig, entityKind, getColumnSearchFieldName);
  const bulkEdit = useBulkEdit<T>(data, bulkEditConfiguration);

  useEffect(() => {
    onHiddenColumnsChange?.(userHiddenColumns);
  }, [userHiddenColumns, onHiddenColumnsChange]);

  useEffect(() => {
    if (defaultHiddenColumns) {
      setUserHiddenColumns(defaultHiddenColumns);
    }
  }, [defaultHiddenColumns]);

  useEffect(() => {
    setAdvancedNestedSearch(defaultAdvancedNestedSearch);
  }, [defaultAdvancedNestedSearch]);

  useEffect(() => {
    if (filterString) {
      setIsFilterBuilderVisible(true);
    }
  }, [filterString]);

  const isCursorPaginationMode = paginationMode === 'cursor';
  const handleChangePage = (updatedPageIndex: number) =>
    isCursorPaginationMode && updatedPageIndex >= loadedPageCount ? onShowNextPage() : onChangePage(updatedPageIndex);
  const pageCountWithNext = loadedPageCount + (hasNextPage ? 1 : 0);
  const pagination: Pagination = {
    pageIndex,
    pageSize,
    totalItemCount: isCursorPaginationMode ? pageCountWithNext * pageSize : totalItems || 0,
    pageSizeOptions: DEFAULT_PAGE_SIZES,
    onChangePage: handleChangePage,
    onChangeItemsPerPage: setPageSize,
    summary: totalItems ? t('totalRecords', { total: totalItems }) : undefined,
  };

  const getNextPageButtonSelector = (loadedPageCount: number) =>
    `[data-test-subj="pagination-button-${loadedPageCount}"]`;

  // A cursor pagination mode shows "..." instead of the number of that page
  const tablePaginationStyle =
    isCursorPaginationMode ? { [getNextPageButtonSelector(loadedPageCount)]: nextPageButtonStyle } : undefined;

  const tableColumnsWithControlColumns: WfoStructuredSearchTableColumnConfig<T> = {
    ...getRowActionsColumn({ onViewDetails: setRowDetailModalData, renderRowActions }),
    ...tableColumnConfig,
  };

  const tableSettingsColumns = getTableSettingsColumns(tableColumnConfig, hiddenColumns, nonEditableColumns);
  const tableColumns = bulkEdit.withBulkEditColumns(tableColumnsWithControlColumns);

  const getRowDetailContent = (row: T) =>
    renderRowDetails ?
      renderRowDetails(row)
    : <WfoRowDetails row={row} isLoading={false} tableColumnConfig={tableColumnConfig} />;
  const rowDetailContent = rowDetailModalData && getRowDetailContent(rowDetailModalData);

  const handleUpdateTableConfig = (updatedTableConfig: TableSettingsConfig<T>) => {
    const updatedHiddenColumns = updatedTableConfig.columns
      .filter((column) => !column.isVisible)
      .map((hiddenColumn) => hiddenColumn.field);
    setUserHiddenColumns(updatedHiddenColumns);
    setShowTableSettingsModal(false);
    setPageSize(updatedTableConfig.selectedPageSize);
    setTableConfigToLocalStorage(localStorageKey, {
      hiddenColumns: updatedHiddenColumns,
      selectedPageSize: updatedTableConfig.selectedPageSize,
      advancedNestedSearch,
    });
  };

  // The toggles apply live, so persist them immediately alongside the currently committed
  // hidden columns and page size instead of waiting for the modal's "Update" action.
  const handleToggleAdvancedNestedSearch = (checked: boolean) => {
    setAdvancedNestedSearch(checked);
    setTableConfigToLocalStorage(localStorageKey, {
      hiddenColumns: userHiddenColumns,
      selectedPageSize: pageSize ?? DEFAULT_PAGE_SIZE,
      advancedNestedSearch: checked,
    });
  };

  const handleResetToDefaults = () => {
    const defaultTableConfig = getDefaultTableConfig<T>(localStorageKey);
    setUserHiddenColumns(defaultTableConfig.hiddenColumns);
    setPageSize(defaultTableConfig.selectedPageSize);
    setAdvancedNestedSearch(defaultTableConfig.advancedNestedSearch ?? false);
    setShowTableSettingsModal(false);
    clearTableConfigFromLocalStorage(localStorageKey);
  };

  const handleColumnFilterSearch = ({ field, searchText }: WfoDataSearch<T>) => {
    const columnFilter = buildColumnFilter(field, searchText, filterString);
    if (!columnFilter) {
      return;
    }
    onUpdateFilterString(columnFilter.filterString);
    handleSearch({ ruleGroup: columnFilter.ruleGroup });
  };

  const bulkEditActions = bulkEditConfiguration?.renderActions?.({
    selectedRows: bulkEdit.selectedRows,
    clearSelection: bulkEdit.handleClearSelection,
  });

  return (
    // Modals opened from a row's "..." menu stay open while the rows refresh
    <WfoMenuModalHost>
      <EuiFlexGroup alignItems="center" gutterSize="s">
        {!isFilterBuilderVisible && (
          <EuiFlexItem grow={false}>
            <EuiButton
              css={toggleButtonStyles}
              onClick={() => setIsFilterBuilderVisible(true)}
              id={'button-toggle-filter-builder'}
              data-test-id={'button-toggle-filter-builder'}
              fill
              type="submit"
              iconType="filter"
              iconSide="left"
              aria-label={t('createFilter')}
            >
              {t('createFilter')}
            </EuiButton>
          </EuiFlexItem>
        )}
        <WfoSearchFieldWithActions
          queryString={queryString}
          onChangeQueryString={onChangeQueryString}
          onSearchQueryString={onSearchQueryString}
          onShowInformation={() => setShowInformationModal(true)}
        />
        {showAskAgent && <WfoAskAgentButton isFlexItem />}
        <EuiFlexItem grow={false}>
          <WfoStructuredSearchTableOptionsMenu
            onShowTableSettings={() => setShowTableSettingsModal(true)}
            advancedNestedSearch={advancedNestedSearch}
            onToggleAdvancedNestedSearch={handleToggleAdvancedNestedSearch}
            retrieverType={retrieverType}
            onUpdateRetrieverType={onUpdateRetrieverType}
            onExportData={onExportData}
            exportDataIsLoading={exportDataIsLoading}
            bulkEdit={bulkEdit}
          />
        </EuiFlexItem>
      </EuiFlexGroup>

      {isFilterBuilderVisible && (
        <>
          <EuiSpacer size="s" />
          <WfoFilterBuilder
            filterString={filterString}
            onUpdateFilterString={onUpdateFilterString}
            isValidFilterString={isValidFilterString}
            queryBuilderRuleGroup={queryBuilderRuleGroup}
            onUpdateQueryBuilder={onUpdateQueryBuilder}
            handleSearch={handleSearch}
            onToggleFilterBuilder={setIsFilterBuilderVisible}
            useAdvancedNestedSearch={advancedNestedSearch}
            entityKind={entityKind}
            error={error}
          />
        </>
      )}

      {error && !isFilterBuilderVisible && <WfoErrorWithMessage error={error} />}

      {bulkEdit.isBulkEditMode && <WfoBulkEditToolbar bulkEdit={bulkEdit} actions={bulkEditActions} />}

      <EuiSpacer size="m" />

      <div css={tablePaginationStyle}>
        <WfoTable<T>
          columnConfig={tableColumns}
          hiddenColumns={hiddenColumns}
          rowExpandingConfiguration={rowExpandingConfiguration}
          onUpdateDataSorting={onUpdateDataSorting}
          onUpdateDataSearch={handleColumnFilterSearch}
          dataSorting={dataSorting}
          data={data}
          isLoading={isLoading}
          loadingSkeletonRowCount={pageSize}
          pagination={pagination}
          {...tableProps}
        />
      </div>

      {showTableSettingsModal && (
        <TableSettingsModal
          tableConfig={{
            columns: tableSettingsColumns,
            selectedPageSize: pageSize ?? DEFAULT_PAGE_SIZE,
          }}
          pageSizeOptions={DEFAULT_PAGE_SIZES}
          onClose={() => setShowTableSettingsModal(false)}
          onUpdateTableConfig={handleUpdateTableConfig}
          onResetToDefaults={handleResetToDefaults}
        />
      )}

      {showInformationModal && <WfoSearchHelpModal onClose={() => setShowInformationModal(false)} />}

      {rowDetailModalData && (
        <WfoInformationModal title={detailModalTitle} onClose={() => setRowDetailModalData(undefined)}>
          {rowDetailContent}
        </WfoInformationModal>
      )}
    </WfoMenuModalHost>
  );
};
