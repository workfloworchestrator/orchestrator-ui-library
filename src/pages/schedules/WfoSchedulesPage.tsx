import React, { FC, useContext, useEffect, useState } from 'react';
import type { RuleGroupType } from 'react-querybuilder';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';

import { EuiButton, EuiFlexGroup, EuiFlexItem } from '@elastic/eui';

import {
  METADATA_SCHEDULES_LOCAL_STORAGE_KEY,
  PATH_SCHEDULES_NEW,
  StoredTableConfig,
  WfoFirstPartUUID,
  WfoFormInputsPopover,
  WfoMenuItem,
  WfoProductBlockBadge,
  WfoScheduledTasksBadges,
} from '@/components';
import { useWfoAgentPage } from '@/components/WfoAgentChat/WfoAgentPageContext';
import { WfoAgentVisible, buildWfoAgentListPage, isWfoAgentUuid } from '@/components/WfoAgentChat/pageContext';
import { WfoContentHeader } from '@/components/WfoContentHeader/WfoContentHeader';
import { WfoConfidenceScore } from '@/components/WfoSubscription/WfoConfidenceScore';
import { WfoMatchingFields } from '@/components/WfoSubscription/WfoMatchingFields';
import {
  TableColumnKeys,
  WfoStructuredSearchTable,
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
import { ConfirmationDialogContext } from '@/contexts';
import { useShowToastMessage, useStoredTableConfig } from '@/hooks';
import { WfoTrash } from '@/icons';
import {
  useDeleteScheduledTaskMutation,
  useGetScheduledTasksSearchQuery,
  useLazyGetScheduledTasksSearchQuery,
} from '@/rtk';
import type {
  ScheduledTaskSearchNode,
  ScheduledTasksSearchPayload,
  ScheduledTasksSearchResponse,
} from '@/rtk/endpoints/metadata/scheduledTasks';
import { SearchScore, buildGraphqlSearchPayload, getSearchPath } from '@/rtk/graphqlSearch';
import { mapRtkErrorToWfoError } from '@/rtk/utils';
import {
  BadgeType,
  EntityKind,
  MatchingField,
  QueryCombinator,
  ResultColumToPropertyMap,
  ScheduledTaskDefinition,
  SearchOperator,
  SortOrder,
  ToastTypes,
} from '@/types';
import { formatDate, parseDateToLocaleDateTimeString, parseIsoString } from '@/utils';

type ScheduledTaskListItem = ScheduledTaskDefinition & {
  score?: SearchScore;
};

const SCHEDULE_ID_SEARCH_PATH = 'schedule.schedule_id';

// A schedule made through the API has a UUID; a schedule only in code (an APScheduler job) does not, so its task goes
const getVisibleSchedules = (schedules: Pick<ScheduledTaskListItem, 'id' | 'workflowId'>[]): WfoAgentVisible[] => {
  const scheduleIds = schedules.filter(({ id }) => isWfoAgentUuid(id)).map(({ id }) => id);
  const workflowIds = schedules
    .filter(({ id, workflowId }) => !isWfoAgentUuid(id) && isWfoAgentUuid(workflowId))
    .map(({ workflowId }) => workflowId);
  return [
    { kind: 'SCHEDULE', ids: scheduleIds },
    ...(workflowIds.length > 0 ? [{ kind: 'WORKFLOW' as const, ids: [...new Set(workflowIds)] }] : []),
  ];
};

const buildMatchAllRuleGroup = (): RuleGroupType => ({
  combinator: QueryCombinator.AND,
  rules: [
    {
      field: SCHEDULE_ID_SEARCH_PATH,
      operator: SEARCH_OPERATOR_TO_RQB_OPERATOR_MAP[SearchOperator.HAS_COMPONENT],
      value: '',
    },
  ],
});

const buildFilters = (userRuleGroup?: RuleGroupType) => {
  const hasUserRules = !!userRuleGroup && userRuleGroup.rules.length > 0;
  const ruleGroup =
    hasUserRules ?
      { combinator: QueryCombinator.AND, rules: [buildMatchAllRuleGroup(), userRuleGroup] }
    : buildMatchAllRuleGroup();
  return parseRuleGroupToFilters(ruleGroup);
};

const removeMatchAllFieldMatches = (matchingFields: MatchingField[]) =>
  matchingFields.filter(({ path }) => path !== SCHEDULE_ID_SEARCH_PATH);

const ALWAYS_REQUESTED_PROPERTIES: (keyof ScheduledTaskListItem)[] = ['id'];

const getItemsFromGraphqlResponse = (data: ScheduledTasksSearchResponse): ScheduledTaskListItem[] =>
  data.searchEdges.map(
    ({ score, matchingFields, node }) =>
      ({
        ...node,
        score: { score, matchingFields: removeMatchAllFieldMatches(matchingFields) },
      }) as ScheduledTaskListItem,
  );

type WfoScheduledTaskRowDetailsProps = {
  row: ScheduledTaskListItem;
  searchPathToProperty: ResultColumToPropertyMap<ScheduledTaskListItem>;
  tableColumnConfig: WfoStructuredSearchTableColumnConfig<ScheduledTaskListItem>;
};

// The table request leaves out the hidden columns, so the details modal loads all columns of the schedule
const WfoScheduledTaskRowDetails = ({
  row,
  searchPathToProperty,
  tableColumnConfig,
}: WfoScheduledTaskRowDetailsProps) => {
  const { data, isFetching, error } = useGetScheduledTasksSearchQuery(
    {
      ...buildRowDetailsSearchPayload(searchPathToProperty, 'id', row.id),
      includeSubscription: true,
    },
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

const ScheduleTaskButton = () => {
  const t = useTranslations('schedules');
  const router = useRouter();

  return <EuiButton onClick={() => router.push(PATH_SCHEDULES_NEW)}>{t('addSchedule')}</EuiButton>;
};

type WfoDeleteScheduleMenuItemProps = {
  scheduledTask: ScheduledTaskDefinition;
};

const WfoDeleteScheduleMenuItem: FC<WfoDeleteScheduleMenuItemProps> = ({ scheduledTask }) => {
  const t = useTranslations('schedules');
  const tError = useTranslations('errors');
  const { showConfirmDialog } = useContext(ConfirmationDialogContext);
  const { showToastMessage } = useShowToastMessage();
  const [deleteScheduledTask] = useDeleteScheduledTaskMutation();

  const deleteSchedule = () =>
    deleteScheduledTask({ workflowId: scheduledTask.workflowId, scheduleId: scheduledTask.id })
      .unwrap()
      .catch((error) => {
        showToastMessage(ToastTypes.ERROR, '', tError('failedDeletingScheduledTask'));
        console.error('Failed to delete scheduled task.', error);
      });

  const handleDeleteClick = () =>
    showConfirmDialog({
      question: t('deleteConfirmationQuestion'),
      onConfirm: deleteSchedule,
    });

  return (
    <WfoMenuItem icon={WfoTrash} onClick={handleDeleteClick}>
      {t('deleteSchedule')}
    </WfoMenuItem>
  );
};

export const WfoSchedulesPage = () => {
  const t = useTranslations('schedules');
  const [tableDefaults, setTableDefaults] = useState<StoredTableConfig<ScheduledTaskListItem>>();

  const getStoredTableConfig = useStoredTableConfig<ScheduledTaskListItem>(METADATA_SCHEDULES_LOCAL_STORAGE_KEY);

  const {
    committedQueryString,
    committedFilterString,
    retrieverType,
    dataSorting,
    pageSize,
    cursor,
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
    pageIndex,
    loadedPageCount,
    showPage,
    onShowNextPage,
    committedRuleGroup,
  } = useStructuredSearchState<ScheduledTaskListItem>({
    defaultSorting: { field: 'name', sortOrder: SortOrder.ASC },
  });

  const defaultTableColumns: WfoStructuredSearchTableColumnConfig<ScheduledTaskListItem> = {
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
    id: {
      columnType: ColumnType.DATA,
      searchPath: SCHEDULE_ID_SEARCH_PATH,
      label: t('id'),
      width: '90px',
      renderData: (value) => <WfoFirstPartUUID UUID={value} />,
      renderDetails: (value) => value,
      renderTooltip: (value) => value,
    },
    workflowName: {
      columnType: ColumnType.DATA,
      searchPath: 'schedule.workflow_name',
      label: t('task'),
      width: '200px',
      renderData: (workflowName) => (
        <WfoProductBlockBadge badgeType={BadgeType.TASK}>{workflowName}</WfoProductBlockBadge>
      ),
    },
    name: {
      columnType: ColumnType.DATA,
      searchPath: 'schedule.name',
      label: t('taskDescription'),
      width: '500px',
    },
    subscriptionId: {
      columnType: ColumnType.DATA,
      searchPath: 'schedule.subscription_id',
      label: t('subscription'),
      width: '400px',
      renderData: (_, { subscriptionId, subscriptionDescription }) =>
        subscriptionId ?
          <Link
            href={`/subscriptions/${subscriptionId}`}
            css={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {subscriptionDescription}
          </Link>
        : '',
      renderDetails: (_, { subscriptionId }) => subscriptionId,
      renderTooltip: (_, { subscriptionId }) => subscriptionId,
      clipboardText: (_, { subscriptionId }) => subscriptionId ?? '',
    },
    nextRunTime: {
      columnType: ColumnType.DATA,
      searchPath: 'schedule.next_run_time',
      label: t('nextRuntime'),
      width: '180px',
      renderData: (date) => formatDate(date),
      renderDetails: parseIsoString(parseDateToLocaleDateTimeString),
      clipboardText: parseIsoString(parseDateToLocaleDateTimeString),
      renderTooltip: parseIsoString(parseDateToLocaleDateTimeString),
    },
    trigger: {
      columnType: ColumnType.DATA,
      searchPath: 'schedule.trigger',
      label: t('schedule'),
      width: '255px',
      renderData: (trigger) => (
        <EuiFlexGroup gutterSize="s" justifyContent="flexStart" alignItems="center">
          <EuiFlexItem grow={0}>
            <WfoScheduledTasksBadges workflowSchedules={[trigger]} />
          </EuiFlexItem>
          <EuiFlexItem>{trigger}</EuiFlexItem>
        </EuiFlexGroup>
      ),
    },
  };

  const searchPathToProperty = getSearchPathToPropertyMap<ScheduledTaskListItem>(defaultTableColumns);

  // The search payload is derived entirely from the committed search state, which lives in the URL
  const searchPayload: ScheduledTasksSearchPayload = {
    ...buildGraphqlSearchPayload<ScheduledTaskListItem>({
      searchPathToProperty,
      alwaysRequestedProperties: ALWAYS_REQUESTED_PROPERTIES,
      hiddenColumns,
      dataSorting,
      query: committedQueryString,
      pageSize,
      pageIndex,
      retrieverType,
      filters: buildFilters(committedRuleGroup),
      cursor,
    }),
    includeSubscription: !hiddenColumns.includes('subscriptionId'),
  };
  const { data, currentData, error, isFetching } = useGetScheduledTasksSearchQuery(searchPayload);

  const scheduledTaskListItems = data && !isSearchBlocked ? getItemsFromGraphqlResponse(data) : [];

  useEffect(() => {
    const storedConfig = getStoredTableConfig();
    if (storedConfig) {
      setTableDefaults(storedConfig);
      initPageSize(storedConfig.selectedPageSize);
    }
  }, [getStoredTableConfig, initPageSize]);

  const sortableAndFilterableFieldNames = [...searchPathToProperty.values()].map(String);
  const isSortingAllowed = queryString === '';
  const tableConfig = mapSortableAndFilterableValuesToTableColumnConfig<ScheduledTaskListItem>(
    defaultTableColumns,
    isSortingAllowed ? sortableAndFilterableFieldNames : [],
    sortableAndFilterableFieldNames,
  );

  const totalItems = !isSearchBlocked && (data?.pageInfo?.totalItems || false);
  const hasNextPage = !isSearchBlocked && (data?.pageInfo?.hasNextPage ?? false);
  const nextPageCursor = data?.nextPageCursor ?? undefined;

  // The schedules on screen, in display order: the rows the table gets. Only from `currentData`, the result for the
  // current page: while another page loads, `data` still holds the previous rows.
  useWfoAgentPage(
    buildWfoAgentListPage({
      page: 'metadata',
      visible: currentData && !isSearchBlocked && !error ? getVisibleSchedules(scheduledTaskListItems) : undefined,
      filtered: !!(committedQueryString || committedFilterString),
      pageIndex,
      pageSize,
      totalItems,
    }),
  );

  const [getScheduledTasksSearchTrigger] = useLazyGetScheduledTasksSearchQuery();
  const { exportData, isExporting } = useTableCsvExport<
    ScheduledTaskListItem,
    ScheduledTasksSearchPayload,
    ScheduledTaskSearchNode
  >({
    searchPayload,
    fetchPage: (payload) => getScheduledTasksSearchTrigger(payload).unwrap(),
    mapResponse: getItemsFromGraphqlResponse,
    tableColumns: defaultTableColumns,
    hiddenColumns,
    fileName: 'Schedules',
  });

  const onShowNextPageFromCursor = () => {
    if (!isFetching) {
      onShowNextPage(nextPageCursor);
    }
  };

  // only show 'score' when there is an active query or filter, and it is not configurable by the user
  const additionalHiddenColumns: TableColumnKeys<ScheduledTaskListItem> =
    committedQueryString || committedFilterString ? [] : ['score'];
  const nonEditableColumns: TableColumnKeys<ScheduledTaskListItem> = ['score'];

  const renderRowDetails = (row: ScheduledTaskListItem) => (
    <WfoScheduledTaskRowDetails
      row={row}
      searchPathToProperty={searchPathToProperty}
      tableColumnConfig={defaultTableColumns}
    />
  );

  return (
    <>
      <WfoContentHeader title={t('title')}>
        <ScheduleTaskButton />
      </WfoContentHeader>
      <WfoStructuredSearchTable<ScheduledTaskListItem>
        entityKind={EntityKind.SCHEDULE}
        detailModalTitle={t('detailsTitle')}
        renderRowDetails={renderRowDetails}
        data={scheduledTaskListItems}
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
        localStorageKey={METADATA_SCHEDULES_LOCAL_STORAGE_KEY}
        renderRowActions={(scheduledTask) => (
          <>
            <WfoFormInputsPopover formInputs={scheduledTask.formInputs} />
            <WfoDeleteScheduleMenuItem scheduledTask={scheduledTask} />
          </>
        )}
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
        showAskAgent
      />
    </>
  );
};
