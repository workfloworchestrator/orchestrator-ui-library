import React, { useEffect, useState } from 'react';
import type { RuleGroupType } from 'react-querybuilder';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';

import {
  PATH_WORKFLOWS,
  StoredTableConfig,
  WfoDateTime,
  WfoFilterTab,
  WfoProcessListNoteEdit,
  WfoProcessStatusBadge,
  WfoWorkflowTargetBadge,
} from '@/components';
import { WfoConfidenceScore } from '@/components/WfoSubscription/WfoConfidenceScore';
import { WfoMatchingFields } from '@/components/WfoSubscription/WfoMatchingFields';
import { useWfoAgentPage } from '@/components/WfoAgentChat/WfoAgentPageContext';
import { WfoAgentTab, buildWfoAgentListPage } from '@/components/WfoAgentChat/pageContext';
import {
  TableColumnKeys,
  WfoFirstPartUUID,
  WfoStructuredSearchTable,
  WfoStructuredSearchTableBulkEditConfiguration,
  WfoStructuredSearchTableColumnConfig,
  useStructuredSearchState,
} from '@/components/WfoTable';
import { WfoRowDetails, useTableCsvExport } from '@/components/WfoTable/WfoStructuredSearchTable';
import {
  SEARCH_OPERATOR_TO_RQB_OPERATOR_MAP,
  buildRowDetailsSearchPayload,
  getSearchPathToPropertyMap,
  parseRuleGroupToFilters,
} from '@/components/WfoTable/WfoStructuredSearchTable/utils';
import { ColumnType } from '@/components/WfoTable/WfoTable';
import { mapSortableAndFilterableValuesToTableColumnConfig } from '@/components/WfoTable/WfoTable/utils';
import { useStoredTableConfig } from '@/hooks';
import { WfoProcessListSubscriptionsCell } from '@/pages';
import { useGetProcessListSearchQuery, useLazyGetProcessListSearchQuery } from '@/rtk';
import type {
  ProcessListSearchPayload,
  ProcessListSearchResponse,
  ProcessSearchNode,
  ProcessSubscriptions,
} from '@/rtk/endpoints/processList';
import { SearchScore, buildGraphqlSearchPayload, getSearchPath } from '@/rtk/graphqlSearch';
import { mapRtkErrorToWfoError } from '@/rtk/utils';
import { EntityKind, Process, ProcessStatus, ResultColumToPropertyMap, SortOrder } from '@/types';
import { getConcatenatedResult, parseDate, parseDateToLocaleDateTimeString } from '@/utils';

import { WfoProcessListRowActions } from './WfoProcessListActions';

export type ProcessListItem = Pick<
  Process,
  | 'workflowName'
  | 'lastStep'
  | 'lastStatus'
  | 'workflowTarget'
  | 'createdBy'
  | 'assignee'
  | 'processId'
  | 'note'
  | 'userPermissions'
  | 'isTask'
> & {
  startedAt: Date;
  lastModifiedAt: Date;
  'product.name'?: string;
  'product.tag'?: string;
  'customer.fullname': string;
  'customer.shortcode': string;
  subscriptions?: ProcessSubscriptions;
  score?: SearchScore;
};

const getSubscriptions = (value?: ProcessSubscriptions) => value?.page ?? [];

const getSubscriptionsExportText = (subscriptions?: ProcessSubscriptions): string =>
  getConcatenatedResult(getSubscriptions(subscriptions), ['subscriptionId', 'description']);

const ALWAYS_REQUESTED_PROPERTIES: (keyof ProcessListItem)[] = [
  'processId',
  'workflowName',
  'lastStatus',
  'workflowTarget',
];

const buildStatusRuleGroup = (statuses: ProcessStatus[], excludeStatuses: boolean): RuleGroupType => ({
  combinator: excludeStatuses ? 'and' : 'or',
  rules: statuses.map((status) => ({
    field: 'process.last_status',
    operator: excludeStatuses ? SEARCH_OPERATOR_TO_RQB_OPERATOR_MAP.neq : SEARCH_OPERATOR_TO_RQB_OPERATOR_MAP.eq,
    value: status,
  })),
});

const buildTabRuleGroup = (isTask: boolean, statuses: ProcessStatus[], excludeStatuses: boolean): RuleGroupType => ({
  combinator: 'and',
  rules: [
    { field: 'process.is_task', operator: SEARCH_OPERATOR_TO_RQB_OPERATOR_MAP.eq, value: isTask },
    buildStatusRuleGroup(statuses, excludeStatuses),
  ],
});

// The filters of the tab and the filter the user committed, combined into one search filter
const buildTabAndUserFilters = (
  isTask: boolean,
  statuses: ProcessStatus[],
  excludeStatuses: boolean,
  userRuleGroup?: RuleGroupType,
) => {
  const ruleGroups = [buildTabRuleGroup(isTask, statuses, excludeStatuses), userRuleGroup].filter(
    Boolean,
  ) as RuleGroupType[];
  return parseRuleGroupToFilters(ruleGroups.length === 1 ? ruleGroups[0] : { combinator: 'and', rules: ruleGroups });
};

const getItemsFromGraphqlResponse = (data: ProcessListSearchResponse): ProcessListItem[] =>
  data.searchEdges.map(
    ({ score, matchingFields, node }) =>
      ({
        ...node,
        'product.name': node.product?.name,
        'product.tag': node.product?.tag,
        'customer.fullname': node.customer?.fullname,
        'customer.shortcode': node.customer?.shortcode,
        startedAt: parseDate(node.startedAt),
        lastModifiedAt: parseDate(node.lastModifiedAt),
        score: { score, matchingFields },
      }) as ProcessListItem,
  );

type WfoProcessRowDetailsProps = {
  row: ProcessListItem;
  searchPathToProperty: ResultColumToPropertyMap<ProcessListItem>;
  tableColumnConfig: WfoStructuredSearchTableColumnConfig<ProcessListItem>;
};

// The table request leaves out the hidden columns, so the details modal loads the full process
const WfoProcessRowDetails = ({ row, searchPathToProperty, tableColumnConfig }: WfoProcessRowDetailsProps) => {
  const { data, isFetching, error } = useGetProcessListSearchQuery(
    { ...buildRowDetailsSearchPayload(searchPathToProperty, 'processId', row.processId), includeSubscriptions: true },
    { refetchOnMountOrArgChange: true },
  );

  const detailRow = data && getItemsFromGraphqlResponse(data)[0];

  return (
    <WfoRowDetails
      row={detailRow}
      isLoading={isFetching}
      error={mapRtkErrorToWfoError(error)}
      tableColumnConfig={tableColumnConfig}
    />
  );
};

// A filter tab of a process list: the statuses of the processes that it lists
// With excludeStatuses the tab lists the processes that are NOT in one of those statuses
export type WfoProcessListTab<TabType> = WfoFilterTab<TabType> & {
  statuses: ProcessStatus[];
  excludeStatuses?: boolean;
};

export type WfoProcessesListProps = {
  isTask: boolean;
  statuses: ProcessStatus[];
  excludeStatuses?: boolean;
  localStorageKey: string;
  overrideDefaultTableColumns?: (
    defaultTableColumns: WfoStructuredSearchTableColumnConfig<ProcessListItem>,
  ) => WfoStructuredSearchTableColumnConfig<ProcessListItem>;
  bulkEditConfiguration?: WfoStructuredSearchTableBulkEditConfiguration<ProcessListItem>;
  /**
   * The list is the page's main list: it tells the agent which processes are on screen and shows the "ask the agent"
   * button. `activeTab` is the tab as the page resolved it.
   */
  agentPage?: { page: 'workflows' | 'tasks'; activeTab?: WfoAgentTab };
};

export const WfoProcessesList = ({
  isTask,
  statuses,
  excludeStatuses = false,
  localStorageKey,
  overrideDefaultTableColumns,
  bulkEditConfiguration,
  agentPage,
}: WfoProcessesListProps) => {
  const t = useTranslations('processes.index');
  const router = useRouter();
  const getStoredTableConfig = useStoredTableConfig<ProcessListItem>(localStorageKey);
  const [tableDefaults, setTableDefaults] = useState<StoredTableConfig<ProcessListItem>>();
  const {
    committedQueryString,
    committedFilterString,
    committedRuleGroup,
    retrieverType,
    dataSorting,
    pageSize,
    pageIndex,
    cursor,
    loadedPageCount,
    isSearchBlocked,
    queryString,
    filterString,
    queryBuilderRuleGroup,
    isValidFilterString,
    hiddenColumns,
    setHiddenColumns,
    initPageSize,
    onChangeQueryString,
    onSearchQueryString,
    handleApplyFilter,
    onUpdateRetrieverType,
    onUpdateQueryBuilder,
    onUpdateFilterString,
    onUpdateDataSorting,
    onUpdatePageSize,
    showPage,
    onShowNextPage,
  } = useStructuredSearchState<ProcessListItem>({
    defaultSorting: { field: 'lastModifiedAt', sortOrder: SortOrder.DESC },
    // A cursor is only valid within the tab it was requested for
    searchKeyScope: [isTask, statuses, excludeStatuses],
  });

  const defaultTableColumns: WfoStructuredSearchTableColumnConfig<ProcessListItem> = {
    score: {
      columnType: ColumnType.DATA,
      label: t('score'),
      width: '100px',
      excludeFromDetails: true,
      renderData: (value) => (
        <WfoConfidenceScore
          score={value?.score}
          fullyConfident={committedFilterString !== '' && committedQueryString === ''}
        />
      ),
      renderTooltip: (value) => <WfoMatchingFields matchingFields={value?.matchingFields} />,
    },
    workflowName: {
      columnType: ColumnType.DATA,
      searchPath: 'process.workflow_name',
      label: t('workflowName'),
      width: '225px',
      renderData: (value, { processId }) => <Link href={`${PATH_WORKFLOWS}/${processId}`}>{value}</Link>,
      renderTooltip: (value) => value,
    },
    lastStep: {
      columnType: ColumnType.DATA,
      searchPath: 'process.last_step',
      label: t('step'),
      width: '375px',
    },
    lastStatus: {
      columnType: ColumnType.DATA,
      searchPath: 'process.last_status',
      label: t('status'),
      renderData: (cellValue) => <WfoProcessStatusBadge processStatus={cellValue} />,
      width: '150px',
    },
    workflowTarget: {
      columnType: ColumnType.DATA,
      searchPath: 'process.workflow_target',
      label: t('workflowTarget'),
      renderData: (target) => <WfoWorkflowTargetBadge target={target} />,
      width: '100px',
    },
    'product.tag': {
      columnType: ColumnType.DATA,
      searchPath: 'product_tag',
      label: t('productTag'),
      width: '100px',
    },
    'product.name': {
      columnType: ColumnType.DATA,
      searchPath: 'product_name',
      label: t('product'),
      width: '275px',
    },
    'customer.fullname': {
      columnType: ColumnType.DATA,
      label: t('customer'),
      width: '250px',
    },
    'customer.shortcode': {
      columnType: ColumnType.DATA,
      label: t('customerAbbreviation'),
      width: '125px',
    },
    note: {
      columnType: ColumnType.DATA,
      searchPath: 'process.note',
      label: t('note'),
      width: '250px',
      renderData: (note, { processId }) => <WfoProcessListNoteEdit processId={processId} note={note} />,
    },
    subscriptions: {
      columnType: ColumnType.DATA,
      label: t('subscriptions'),
      width: '425px',
      renderData: (value, { processId }) => (
        <WfoProcessListSubscriptionsCell
          subscriptions={getSubscriptions(value)}
          numberOfSubscriptionsToRender={1}
          onMoreSubscriptionsClick={() => router.push(`${PATH_WORKFLOWS}/${processId}`)}
        />
      ),
      renderDetails: (value) => <WfoProcessListSubscriptionsCell subscriptions={getSubscriptions(value)} />,
      renderTooltip: (value) =>
        getSubscriptions(value).map(({ description, subscriptionId }) => <p key={subscriptionId}>- {description}</p>),
      clipboardText: (value) =>
        getSubscriptions(value)
          .map(({ subscriptionId }) => subscriptionId)
          .join(', '),
      renderCsv: getSubscriptionsExportText,
    },
    createdBy: {
      columnType: ColumnType.DATA,
      searchPath: 'process.created_by',
      label: t('createdBy'),
      width: '100px',
    },
    assignee: {
      columnType: ColumnType.DATA,
      searchPath: 'process.assignee',
      label: t('assignee'),
      width: '100px',
    },
    processId: {
      columnType: ColumnType.DATA,
      searchPath: 'process.process_id',
      label: t('processId'),
      width: '95px',
      renderData: (value) => <WfoFirstPartUUID UUID={value} />,
      renderDetails: (value) => value,
      renderTooltip: (value) => value,
    },
    startedAt: {
      columnType: ColumnType.DATA,
      searchPath: 'process.started_at',
      label: t('started'),
      width: '100px',
      renderData: (value) => <WfoDateTime dateOrIsoString={value} />,
      renderDetails: parseDateToLocaleDateTimeString,
      clipboardText: parseDateToLocaleDateTimeString,
      renderTooltip: (value) => value?.toString(),
    },
    lastModifiedAt: {
      columnType: ColumnType.DATA,
      searchPath: 'process.last_modified_at',
      label: t('lastModified'),
      width: '125px',
      renderData: (value) => <WfoDateTime dateOrIsoString={value} />,
      renderDetails: parseDateToLocaleDateTimeString,
      clipboardText: parseDateToLocaleDateTimeString,
      renderTooltip: (value) => value?.toString(),
    },
  };

  const tableColumns =
    overrideDefaultTableColumns ? overrideDefaultTableColumns(defaultTableColumns) : defaultTableColumns;

  const searchPathToProperty = getSearchPathToPropertyMap<ProcessListItem>(tableColumns);

  // The search payload is derived entirely from the committed search state, which lives in the URL
  // (queryString and filterString params). Changing any of these values (whether via the UI or a
  // browser back/forward that updates the URL) produces a new payload and RTK Query re-runs the search.
  // RTK Query keys the request on the serialized payload, so it needs no memoization.
  const searchPayload: ProcessListSearchPayload = {
    ...buildGraphqlSearchPayload<ProcessListItem>({
      searchPathToProperty,
      alwaysRequestedProperties: ALWAYS_REQUESTED_PROPERTIES,
      hiddenColumns,
      dataSorting,
      query: committedQueryString,
      pageSize,
      retrieverType,
      filters: buildTabAndUserFilters(isTask, statuses, excludeStatuses, committedRuleGroup),
      pageIndex,
      cursor,
    }),
    includeSubscriptions: !hiddenColumns.includes('subscriptions'),
  };

  const { data, currentData, error, isFetching } = useGetProcessListSearchQuery(searchPayload);

  useEffect(() => {
    const storedConfig = getStoredTableConfig();
    if (storedConfig) {
      setTableDefaults(storedConfig);
      initPageSize(storedConfig.selectedPageSize);
    }
  }, [getStoredTableConfig, initPageSize]);

  const sortableAndFilterableFieldNames = [...searchPathToProperty.values()].map(String);
  const isSortingAllowed = queryString === '';
  const tableConfig = mapSortableAndFilterableValuesToTableColumnConfig<ProcessListItem>(
    tableColumns,
    isSortingAllowed ? sortableAndFilterableFieldNames : [],
    sortableAndFilterableFieldNames,
  );

  const processListItems = data && !isSearchBlocked ? getItemsFromGraphqlResponse(data) : [];
  const totalItems = !isSearchBlocked && (data?.pageInfo?.totalItems || false);
  const hasNextPage = !isSearchBlocked && (data?.pageInfo?.hasNextPage ?? false);
  const nextPageCursor = data?.nextPageCursor ?? undefined;

  // The processes on screen, in display order: the rows the table gets. Only from `currentData`, the result for the
  // current tab and page: while another tab or page loads, `data` still holds the previous rows.
  useWfoAgentPage(
    agentPage
      && buildWfoAgentListPage({
        ...agentPage,
        visible:
          currentData && !isSearchBlocked && !error ?
            [{ kind: 'PROCESS', ids: processListItems.map(({ processId }) => processId) }]
          : undefined,
        filtered: !!(committedQueryString || committedFilterString),
        pageIndex,
        pageSize,
        totalItems,
      }),
  );

  const [getProcessListSearchTrigger] = useLazyGetProcessListSearchQuery();
  const { exportData, isExporting } = useTableCsvExport<ProcessListItem, ProcessListSearchPayload, ProcessSearchNode>({
    searchPayload,
    fetchPage: (payload) => getProcessListSearchTrigger(payload).unwrap(),
    mapResponse: getItemsFromGraphqlResponse,
    tableColumns,
    hiddenColumns,
    fileName: 'Processes',
  });

  const onShowNextPageFromCursor = () => {
    if (!isFetching) {
      onShowNextPage(nextPageCursor);
    }
  };

  const additionalHiddenColumns: TableColumnKeys<ProcessListItem> =
    // only show 'score' when there is an active query or filter
    committedQueryString || committedFilterString ? [] : ['score'];

  // We manually show/hide the score column and shouldn't be configurable by the user.
  const nonEditableColumns: TableColumnKeys<ProcessListItem> = ['score'];

  const renderRowDetails = (row: ProcessListItem) => (
    <WfoProcessRowDetails row={row} searchPathToProperty={searchPathToProperty} tableColumnConfig={tableColumns} />
  );

  return (
    <WfoStructuredSearchTable<ProcessListItem>
      entityKind={EntityKind.PROCESS}
      detailModalTitle={isTask ? 'Details - Task' : 'Details - Process'}
      renderRowDetails={renderRowDetails}
      data={processListItems}
      error={mapRtkErrorToWfoError(error)}
      rowExpandingConfiguration={undefined}
      defaultHiddenColumns={tableDefaults?.hiddenColumns}
      additionalHiddenColumns={additionalHiddenColumns}
      onHiddenColumnsChange={setHiddenColumns}
      nonEditableColumns={nonEditableColumns}
      defaultAdvancedNestedSearch={tableDefaults?.advancedNestedSearch}
      filterString={filterString}
      handleSearch={handleApplyFilter}
      isLoading={isFetching}
      dataSorting={[dataSorting]}
      isValidFilterString={isValidFilterString}
      localStorageKey={localStorageKey}
      onUpdateFilterString={onUpdateFilterString}
      onUpdateQueryBuilder={onUpdateQueryBuilder}
      onChangeQueryString={onChangeQueryString}
      onSearchQueryString={onSearchQueryString}
      pageIndex={pageIndex}
      onChangePage={showPage}
      onShowNextPage={onShowNextPageFromCursor}
      paginationMode={committedQueryString ? 'cursor' : 'offset'}
      loadedPageCount={loadedPageCount}
      onUpdateRetrieverType={onUpdateRetrieverType}
      queryBuilderRuleGroup={queryBuilderRuleGroup}
      queryString={queryString}
      retrieverType={retrieverType}
      tableColumnConfig={tableConfig}
      getColumnSearchFieldName={(field) => getSearchPath(searchPathToProperty, field)}
      pageSize={pageSize}
      onUpdateDataSorting={onUpdateDataSorting}
      setPageSize={onUpdatePageSize}
      totalItems={totalItems}
      hasNextPage={hasNextPage}
      onExportData={exportData}
      exportDataIsLoading={isExporting}
      bulkEditConfiguration={bulkEditConfiguration}
      renderRowActions={(processListItem) => <WfoProcessListRowActions processListItem={processListItem} />}
      showAskAgent={!!agentPage}
    />
  );
};
