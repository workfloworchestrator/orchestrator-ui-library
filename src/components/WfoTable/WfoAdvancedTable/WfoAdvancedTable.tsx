import React, { useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButton, EuiFlexGroup, EuiFlexItem, EuiSpacer } from '@elastic/eui';

import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_PAGE_SIZES,
  TableColumnKeys,
  TableSettingsConfig,
  TableSettingsModal,
  WfoErrorWithMessage,
  WfoInformationModal,
  WfoKeyValueTable,
  WfoKeyValueTableDataType,
  WfoMenuModalHost,
  WfoSearchField,
  clearTableConfigFromLocalStorage,
  getTableSettingsColumns,
  setTableConfigToLocalStorage,
} from '@/components';
import { WfoAskAgentButton } from '@/components/WfoAgentChat/WfoAskAgentButton';
import { getRowDetailData } from '@/components/WfoTable/WfoAdvancedTable/getRowDetailData';
import { useOrchestratorTheme } from '@/hooks';
import { WfoGraphqlError } from '@/rtk';
import { getDefaultTableConfig } from '@/utils';

import { getRowActionsColumn } from '../WfoRowActionsColumn';
import { WfoTable, WfoTableProps } from '../WfoTable';
import { updateQueryString } from '../WfoTableWithFilter/updateQueryString';
import { WfoAdvancedTableColumnConfig } from './types';

export type WfoAdvancedTableProps<T extends object> = Omit<WfoTableProps<T>, 'columnConfig'> & {
  tableColumnConfig: WfoAdvancedTableColumnConfig<T>;
  defaultHiddenColumns?: TableColumnKeys<T>;
  queryString?: string;
  localStorageKey: string;
  detailModal?: boolean;
  detailModalTitle?: string;
  exportDataIsLoading?: boolean;
  error?: WfoGraphqlError[];
  onUpdateQueryString: (queryString: string) => void;
  onExportData?: () => void;
  disableSearch?: boolean;
  extraButtons?: React.ReactNode;
  // Items for the row's "..." menu (WfoMenuItem, WfoMenuSeparator), after "View details"
  renderRowActions?: (row: T) => React.ReactNode;
  /** Shows the "ask the agent" button next to the search field: for a page's main list, not a table in a detail tab. */
  showAskAgent?: boolean;
};

export const WfoAdvancedTable = <T extends object>({
  tableColumnConfig,
  defaultHiddenColumns = [],
  queryString,
  localStorageKey,
  detailModal = true,
  detailModalTitle = 'Details',
  exportDataIsLoading,
  error,
  onUpdateQueryString,
  onExportData,
  disableSearch = false,
  extraButtons,
  renderRowActions,
  showAskAgent = false,
  ...tableProps
}: WfoAdvancedTableProps<T>) => {
  const { theme } = useOrchestratorTheme();
  const [hiddenColumns, setHiddenColumns] = useState<TableColumnKeys<T>>(defaultHiddenColumns);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedDataForDetailModal, setSelectedDataForDetailModal] = useState<T | undefined>(undefined);
  const t = useTranslations('common');

  useEffect(() => {
    if (defaultHiddenColumns) {
      setHiddenColumns(defaultHiddenColumns);
    }
  }, [defaultHiddenColumns]);

  const { pagination } = tableProps;

  const tableColumnsWithControlColumns: WfoAdvancedTableColumnConfig<T> = {
    ...((detailModal || renderRowActions)
      && getRowActionsColumn({
        onViewDetails: detailModal ? setSelectedDataForDetailModal : undefined,
        renderRowActions,
      })),
    ...tableColumnConfig,
  };

  const tableSettingsColumns = getTableSettingsColumns(tableColumnConfig, hiddenColumns);

  const rowDetailData: WfoKeyValueTableDataType[] | undefined =
    selectedDataForDetailModal && getRowDetailData(selectedDataForDetailModal, tableColumnConfig);

  const handleUpdateTableConfig = (updatedTableConfig: TableSettingsConfig<T>) => {
    const updatedHiddenColumns = updatedTableConfig.columns
      .filter((column) => !column.isVisible)
      .map((hiddenColumn) => hiddenColumn.field);
    setHiddenColumns(updatedHiddenColumns);
    setShowSettingsModal(false);
    setTableConfigToLocalStorage(localStorageKey, {
      hiddenColumns: updatedHiddenColumns,
      selectedPageSize: updatedTableConfig.selectedPageSize,
    });
    pagination?.onChangeItemsPerPage?.(updatedTableConfig.selectedPageSize);
    pagination?.onChangePage?.(0);
  };

  const handleResetToDefaults = () => {
    const defaultTableConfig = getDefaultTableConfig<T>(localStorageKey);
    setHiddenColumns(defaultTableConfig.hiddenColumns);
    setShowSettingsModal(false);
    clearTableConfigFromLocalStorage(localStorageKey);
    pagination?.onChangeItemsPerPage?.(defaultTableConfig.selectedPageSize ?? DEFAULT_PAGE_SIZE);
    pagination?.onChangePage?.(0);
  };

  return (
    // Modals opened from a row's "..." menu stay open while the rows refresh
    <WfoMenuModalHost>
      <EuiFlexGroup alignItems="center">
        <EuiFlexItem>
          {!disableSearch && <WfoSearchField queryString={queryString} onUpdateQueryString={onUpdateQueryString} />}
        </EuiFlexItem>
        {showAskAgent && <WfoAskAgentButton isFlexItem />}
        <EuiButton onClick={() => setShowSettingsModal(true)}>{t('editColumns')}</EuiButton>
        {onExportData && (
          <EuiButton isLoading={exportDataIsLoading} onClick={() => onExportData()}>
            {t('export')}
          </EuiButton>
        )}
        {extraButtons}
      </EuiFlexGroup>
      {error && <WfoErrorWithMessage error={error} />}
      <EuiSpacer size="m" />
      <WfoTable
        columnConfig={tableColumnsWithControlColumns}
        hiddenColumns={hiddenColumns}
        onUpdateDataSearch={({ field, searchText }) =>
          onUpdateQueryString(updateQueryString(queryString ?? '', field.toString(), searchText))
        }
        {...tableProps}
      />

      {showSettingsModal && (
        <TableSettingsModal
          tableConfig={{
            columns: tableSettingsColumns,
            selectedPageSize: pagination?.pageSize ?? DEFAULT_PAGE_SIZE,
          }}
          pageSizeOptions={pagination?.pageSizeOptions ?? DEFAULT_PAGE_SIZES}
          onClose={() => setShowSettingsModal(false)}
          onUpdateTableConfig={handleUpdateTableConfig}
          onResetToDefaults={handleResetToDefaults}
        />
      )}

      {rowDetailData && (
        <WfoInformationModal
          title={detailModalTitle}
          onClose={() => setSelectedDataForDetailModal(undefined)}
          maxWidth={theme.breakpoint.m}
        >
          <WfoKeyValueTable keyValues={rowDetailData} showCopyToClipboardIcon />
        </WfoInformationModal>
      )}
    </WfoMenuModalHost>
  );
};
