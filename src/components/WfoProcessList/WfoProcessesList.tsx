import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';

import {
  FilterQuery,
  PATH_WORKFLOWS,
  WfoDateTime,
  WfoProcessListNoteEdit,
  WfoProcessStatusBadge,
  WfoWorkflowTargetBadge,
  getPageIndexChangeHandler,
  getPageSizeChangeHandler,
} from '@/components';
import { useWfoAgentPage } from '@/components/WfoAgentChat/WfoAgentPageContext';
import { WfoAgentTab, buildWfoAgentListPage } from '@/components/WfoAgentChat/pageContext';
import {
  DEFAULT_PAGE_SIZES,
  TableColumnKeys,
  WfoDataSorting,
  WfoFirstPartUUID,
  getDataSortHandler,
  getQueryStringHandler,
} from '@/components/WfoTable';
import { WfoAdvancedTable } from '@/components/WfoTable/WfoAdvancedTable';
import { WfoAdvancedTableColumnConfig } from '@/components/WfoTable/WfoAdvancedTable/types';
import { ColumnType, Pagination } from '@/components/WfoTable/WfoTable';
import { mapSortableAndFilterableValuesToTableColumnConfig } from '@/components/WfoTable/WfoTable/utils';
import { useShowToastMessage } from '@/hooks';
import { DataDisplayParams } from '@/hooks';
import { WfoProcessListSubscriptionsCell } from '@/pages';
import { ProcessListResponse, useGetProcessListQuery, useLazyGetProcessListQuery } from '@/rtk';
import { mapRtkErrorToWfoError } from '@/rtk/utils';
import { GraphqlQueryVariables, Process, SortOrder } from '@/types';
import { parseDateToLocaleDateTimeString } from '@/utils';
import { getQueryVariablesForExport } from '@/utils';
import { csvDownloadHandler, getCsvFileNameWithDate } from '@/utils/csvDownload';

import { WfoProcessListRowActions } from './WfoProcessListActions';
import {
  graphQlProcessFilterMapper,
  graphQlProcessSortMapper,
  mapGraphQlProcessListExportResultToProcessListItems,
  mapGraphQlProcessListResultToPageInfo,
  mapGraphQlProcessListResultToProcessListItems,
} from './processListObjectMappers';

export type ProcessListItem = Pick<
  Process,
  | 'workflowName'
  | 'lastStep'
  | 'lastStatus'
  | 'workflowTarget'
  | 'createdBy'
  | 'assignee'
  | 'processId'
  | 'subscriptions'
  | 'note'
  | 'userPermissions'
  | 'isTask'
> & {
  startedAt: Date;
  lastModifiedAt: Date;
  productName?: string;
  tag?: string;
  customer: string;
  customerAbbreviation: string;
};

export type ProcessListExportItem = Omit<ProcessListItem, 'subscriptions'> & {
  subscriptions: string;
};

export type WfoProcessesListProps = {
  alwaysOnFilters?: FilterQuery<ProcessListItem>[];
  defaultHiddenColumns: TableColumnKeys<ProcessListItem> | undefined;
  localStorageKey: string;
  dataDisplayParams: DataDisplayParams<ProcessListItem>;
  setDataDisplayParam: <DisplayParamKey extends keyof DataDisplayParams<ProcessListItem>>(
    prop: DisplayParamKey,
    value: DataDisplayParams<ProcessListItem>[DisplayParamKey],
  ) => void;
  overrideDefaultTableColumns?: (
    defaultTableColumns: WfoAdvancedTableColumnConfig<ProcessListItem>,
  ) => WfoAdvancedTableColumnConfig<ProcessListItem>;
  /**
   * The list is the page's main list: it tells the agent which processes are on screen and shows the "ask the agent"
   * button. `activeTab` is the tab as the page resolved it.
   */
  agentPage?: { page: 'workflows' | 'tasks'; activeTab?: WfoAgentTab };
};

export const WfoProcessesList = ({
  alwaysOnFilters,
  defaultHiddenColumns = [],
  localStorageKey,
  dataDisplayParams,
  overrideDefaultTableColumns,
  setDataDisplayParam,
  agentPage,
}: WfoProcessesListProps) => {
  const t = useTranslations('processes.index');
  const tError = useTranslations('errors');
  const { showToastMessage } = useShowToastMessage();
  const router = useRouter();
  const { pageSize, pageIndex, sortBy, queryString } = dataDisplayParams;

  const processListQueryVars: GraphqlQueryVariables<Process> = {
    first: pageSize,
    after: pageIndex * pageSize,
    sortBy: graphQlProcessSortMapper(sortBy),
    filterBy: graphQlProcessFilterMapper(alwaysOnFilters),
    query: queryString || undefined,
  };

  const { data, currentData, isFetching, error } = useGetProcessListQuery(processListQueryVars);

  const [getProcessListTrigger, { isFetching: isFetchingCsv }] = useLazyGetProcessListQuery();

  const { processes, pageInfo } = data || {};

  const processListItems = mapGraphQlProcessListResultToProcessListItems(processes || []);

  // The processes on screen, in display order: the rows the table gets. Only from `currentData`, the result for the
  // current tab and page: while another tab or page loads, `data` still holds the previous rows.
  useWfoAgentPage(
    agentPage
      && buildWfoAgentListPage({
        ...agentPage,
        visible:
          currentData && !error ?
            [{ kind: 'PROCESS', ids: processListItems.map(({ processId }) => processId) }]
          : undefined,
        filtered: !!queryString,
        pageIndex,
        pageSize,
        totalItems: pageInfo?.totalItems,
      }),
  );

  const defaultTableColumns: WfoAdvancedTableColumnConfig<ProcessListItem> = {
    workflowName: {
      columnType: ColumnType.DATA,
      label: t('workflowName'),
      width: '225px',
      renderData: (value, { processId }) => <Link href={`${PATH_WORKFLOWS}/${processId}`}>{value}</Link>,
      renderTooltip: (value) => value,
    },
    lastStep: {
      columnType: ColumnType.DATA,
      label: t('step'),
      width: '375px',
    },
    lastStatus: {
      columnType: ColumnType.DATA,
      label: t('status'),
      renderData: (cellValue) => <WfoProcessStatusBadge processStatus={cellValue} />,
      width: '150px',
    },
    workflowTarget: {
      columnType: ColumnType.DATA,
      label: t('workflowTarget'),
      renderData: (target) => <WfoWorkflowTargetBadge target={target} />,
      width: '100px',
    },
    tag: {
      columnType: ColumnType.DATA,
      label: t('productTag'),
      width: '100px',
    },
    productName: {
      columnType: ColumnType.DATA,
      label: t('product'),
      width: '275px',
    },
    customer: {
      columnType: ColumnType.DATA,
      label: t('customer'),
      width: '250px',
    },
    customerAbbreviation: {
      columnType: ColumnType.DATA,
      label: t('customerAbbreviation'),
      width: '125px',
    },
    note: {
      columnType: ColumnType.DATA,
      label: t('note'),
      width: '250px',
      renderData: (note, { processId }) => <WfoProcessListNoteEdit processId={processId} note={note} />,
    },
    subscriptions: {
      columnType: ColumnType.DATA,
      label: t('subscriptions'),
      width: '425px',
      renderData: ({ page: subscriptions }, { processId }) => (
        <WfoProcessListSubscriptionsCell
          subscriptions={subscriptions}
          numberOfSubscriptionsToRender={1}
          onMoreSubscriptionsClick={() => router.push(`${PATH_WORKFLOWS}/${processId}`)}
        />
      ),
      renderDetails: ({ page: subscriptions }) => <WfoProcessListSubscriptionsCell subscriptions={subscriptions} />,
      renderTooltip: ({ page: subscriptions }) =>
        subscriptions.map(({ description, subscriptionId }) => <p key={subscriptionId}>- {description}</p>),
      clipboardText: ({ page: subscriptions }) => subscriptions.map(({ subscriptionId }) => subscriptionId).join(', '),
    },
    createdBy: {
      columnType: ColumnType.DATA,
      label: t('createdBy'),
      width: '100px',
    },
    assignee: {
      columnType: ColumnType.DATA,
      label: t('assignee'),
      width: '100px',
    },
    processId: {
      columnType: ColumnType.DATA,
      label: t('processId'),
      width: '90px',
      renderData: (value) => <WfoFirstPartUUID UUID={value} />,
      renderDetails: (value) => value,
      renderTooltip: (value) => value,
    },
    startedAt: {
      columnType: ColumnType.DATA,
      label: t('started'),
      width: '100px',
      renderData: (value) => <WfoDateTime dateOrIsoString={value} />,
      renderDetails: parseDateToLocaleDateTimeString,
      clipboardText: parseDateToLocaleDateTimeString,
      renderTooltip: (value) => value.toString(),
    },
    lastModifiedAt: {
      columnType: ColumnType.DATA,
      label: t('lastModified'),
      width: '125px',
      renderData: (value) => <WfoDateTime dateOrIsoString={value} />,
      renderDetails: parseDateToLocaleDateTimeString,
      clipboardText: parseDateToLocaleDateTimeString,
      renderTooltip: (value) => value.toString(),
    },
  };

  const tableColumns: WfoAdvancedTableColumnConfig<ProcessListItem> =
    overrideDefaultTableColumns ? overrideDefaultTableColumns(defaultTableColumns) : defaultTableColumns;

  const pagination: Pagination = {
    pageSize: pageSize,
    pageIndex: pageIndex,
    pageSizeOptions: DEFAULT_PAGE_SIZES,
    totalItemCount: pageInfo?.totalItems ? pageInfo.totalItems : 0,
    onChangePage: getPageIndexChangeHandler(setDataDisplayParam),
    onChangeItemsPerPage: getPageSizeChangeHandler(setDataDisplayParam),
  };
  const dataSorting: WfoDataSorting<ProcessListItem> = {
    field: sortBy?.field ?? 'lastModified',
    sortOrder: sortBy?.order ?? SortOrder.ASC,
  };

  const getProcessListForExport = () =>
    getProcessListTrigger(getQueryVariablesForExport(processListQueryVars)).unwrap();

  const tableConfig = mapSortableAndFilterableValuesToTableColumnConfig(
    tableColumns,
    pageInfo?.sortFields,
    pageInfo?.filterFields,
  );

  return (
    <WfoAdvancedTable<ProcessListItem>
      queryString={queryString}
      data={processListItems}
      tableColumnConfig={tableConfig}
      dataSorting={[dataSorting]}
      pagination={pagination}
      isLoading={isFetching}
      error={mapRtkErrorToWfoError(error)}
      defaultHiddenColumns={defaultHiddenColumns}
      localStorageKey={localStorageKey}
      detailModalTitle={'Details - Process'}
      onUpdateQueryString={getQueryStringHandler(setDataDisplayParam)}
      onUpdateDataSorting={getDataSortHandler(setDataDisplayParam)}
      onExportData={csvDownloadHandler<ProcessListResponse, ProcessListExportItem>(
        getProcessListForExport,
        mapGraphQlProcessListExportResultToProcessListItems,
        mapGraphQlProcessListResultToPageInfo,
        Object.keys(tableColumns),
        getCsvFileNameWithDate('Processes'),
        showToastMessage,
        tError,
      )}
      exportDataIsLoading={isFetchingCsv}
      renderRowActions={(processListItem) => <WfoProcessListRowActions processListItem={processListItem} />}
      showAskAgent={!!agentPage}
    />
  );
};
