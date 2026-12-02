import React, { useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiSpacer } from '@elastic/eui';

import {
  TableColumnKeys,
  WfoTitleWithWebsocketBadge,
  addStatusFilterFromTab,
  removeTabStatusMatchingFields,
} from '@/components';
import {
  SUBSCRIPTIONS_TABLE_LOCAL_STORAGE_KEY,
  StoredTableConfig,
  SubscriptionSearchListItem,
  WfoContentHeader,
  WfoDateTime,
  WfoFilterTabs,
  WfoFirstPartUUID,
  WfoInlineJson,
  WfoInsyncIcon,
  WfoJsonCodeBlock,
  WfoMenuSeparator,
  WfoStructuredSearchTable,
  WfoStructuredSearchTableColumnConfig,
  WfoSubscriptionActions,
  WfoSubscriptionListTab,
  WfoSubscriptionNoteEdit,
  WfoSubscriptionStatusBadge,
  subscriptionListTabs,
  useStructuredSearchState,
} from '@/components';
import { useWfoAgentPage } from '@/components/WfoAgentChat/WfoAgentPageContext';
import { buildWfoAgentListPage } from '@/components/WfoAgentChat/pageContext';
import { WfoConfidenceScore } from '@/components/WfoSubscription/WfoConfidenceScore';
import { WfoMatchingFields } from '@/components/WfoSubscription/WfoMatchingFields';
import { WfoRowDetails, useTableCsvExport } from '@/components/WfoTable/WfoStructuredSearchTable';
import {
  buildRowDetailsSearchPayload,
  getSearchPathToPropertyMap,
} from '@/components/WfoTable/WfoStructuredSearchTable/utils';
import { ColumnType } from '@/components/WfoTable/WfoTable';
import { mapSortableAndFilterableValuesToTableColumnConfig } from '@/components/WfoTable/WfoTable/utils';
import { useStoredTableConfig } from '@/hooks';
import { useGetSubscriptionListSearchQuery, useLazyGetSubscriptionListSearchQuery } from '@/rtk';
import type {
  SubscriptionListSearchPayload,
  SubscriptionListSearchResponse,
  SubscriptionSearchNode,
} from '@/rtk/endpoints/subscriptionList';
import { buildGraphqlSearchPayload, getSearchPath } from '@/rtk/graphqlSearch';
import { mapRtkErrorToWfoError } from '@/rtk/utils';
import { EntityKind, ResultColumToPropertyMap, SortOrder } from '@/types';
import { parseDate, parseDateToLocaleDateTimeString } from '@/utils';

const ALWAYS_REQUESTED_PROPERTIES: (keyof SubscriptionSearchListItem)[] = ['subscriptionId'];

const getItemsFromGraphqlResponse = (
  response: SubscriptionListSearchResponse,
  selectedTab: WfoSubscriptionListTab,
): SubscriptionSearchListItem[] =>
  response.searchEdges.map(
    ({ score, matchingFields, node }) =>
      ({
        ...node,
        'product.name': node.product?.name,
        'product.tag': node.product?.tag,
        'customer.fullname': node.customer?.fullname,
        'customer.shortcode': node.customer?.shortcode,
        startDate: parseDate(node.startDate),
        endDate: parseDate(node.endDate),
        score: {
          score,
          matchingFields: removeTabStatusMatchingFields(matchingFields, selectedTab),
        },
      }) as SubscriptionSearchListItem,
  );

type WfoSubscriptionRowDetailsProps = {
  row: SubscriptionSearchListItem;
  selectedTab: WfoSubscriptionListTab;
  searchPathToProperty: ResultColumToPropertyMap<SubscriptionSearchListItem>;
  tableColumnConfig: WfoStructuredSearchTableColumnConfig<SubscriptionSearchListItem>;
};

// The table request leaves out the hidden columns, so the details modal loads the full subscription
const WfoSubscriptionRowDetails = ({
  row,
  selectedTab,
  searchPathToProperty,
  tableColumnConfig,
}: WfoSubscriptionRowDetailsProps) => {
  const { data, isFetching, error } = useGetSubscriptionListSearchQuery(
    buildRowDetailsSearchPayload(searchPathToProperty, 'subscriptionId', row.subscriptionId),
    { refetchOnMountOrArgChange: true },
  );

  const detailRow = data && getItemsFromGraphqlResponse(data, selectedTab)[0];

  return (
    <WfoRowDetails
      row={detailRow}
      isLoading={isFetching}
      error={mapRtkErrorToWfoError(error)}
      tableColumnConfig={tableColumnConfig}
    />
  );
};

export type WfoSubscriptionsListPageProps = {
  overrideDefaultTableColumns?: (
    defaultTableColumnConfig: WfoStructuredSearchTableColumnConfig<SubscriptionSearchListItem>,
  ) => WfoStructuredSearchTableColumnConfig<SubscriptionSearchListItem>;
};

export const WfoSubscriptionsListPage = ({
  overrideDefaultTableColumns = (defaultTableColumnConfig) => defaultTableColumnConfig,
}: WfoSubscriptionsListPageProps) => {
  const t = useTranslations('subscriptions.index');
  const tDetail = useTranslations('subscriptions.detail');
  const [activeTab, setActiveTab] = useQueryParam('activeTab', withDefault(StringParam, WfoSubscriptionListTab.ACTIVE));
  const selectedTab = subscriptionListTabs.find(({ id }) => id === activeTab)?.id ?? WfoSubscriptionListTab.ACTIVE;
  const getStoredTableConfig = useStoredTableConfig<SubscriptionSearchListItem>(SUBSCRIPTIONS_TABLE_LOCAL_STORAGE_KEY);
  const [tableDefaults, setTableDefaults] = useState<StoredTableConfig<SubscriptionSearchListItem>>();
  const {
    committedQueryString,
    committedFilterString,
    committedRuleGroup,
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
    resetPage,
    pageIndex,
    loadedPageCount,
    showPage,
    onShowNextPage,
  } = useStructuredSearchState<SubscriptionSearchListItem>({
    defaultSorting: { field: 'startDate', sortOrder: SortOrder.DESC },
    searchKeyScope: [selectedTab],
  });

  const defaultTableColumnConfig: WfoStructuredSearchTableColumnConfig<SubscriptionSearchListItem> = {
    subscriptionId: {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.subscription_id',
      label: t('id'),
      width: '95px',
      renderData: (value) => <WfoFirstPartUUID UUID={value} />,
      renderDetails: (value) => value,
      renderTooltip: (value) => value,
    },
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
    description: {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.description',
      label: t('description'),
      width: '500px',
      renderData: (value, record) => <Link href={`/subscriptions/${record.subscriptionId}`}>{value}</Link>,
      renderTooltip: (value) => value,
    },
    status: {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.status',
      label: t('status'),
      width: '120px',
      renderData: (value) => <WfoSubscriptionStatusBadge status={value} />,
    },
    insync: {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.insync',
      label: t('insync'),
      width: '75px',
      isFilterable: 'toggle',
      renderData: (value) => <WfoInsyncIcon inSync={value} />,
    },
    'product.name': {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.product.name',
      width: '260px',
      label: t('product'),
    },
    'product.tag': {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.product.tag',
      label: t('tag'),
      width: '100px',
    },
    'customer.fullname': {
      columnType: ColumnType.DATA,
      label: t('customerFullname'),
    },
    'customer.shortcode': {
      columnType: ColumnType.DATA,
      label: t('customerShortcode'),
      width: '150px',
    },
    startDate: {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.start_date',
      label: t('startDate'),
      width: '100px',
      renderData: (value) => <WfoDateTime dateOrIsoString={value} />,
      renderDetails: parseDateToLocaleDateTimeString,
      clipboardText: parseDateToLocaleDateTimeString,
      renderTooltip: (cellValue) => cellValue?.toString(),
    },
    endDate: {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.end_date',
      label: t('endDate'),
      width: '100px',
      renderData: (value) => <WfoDateTime dateOrIsoString={value} />,
      renderDetails: parseDateToLocaleDateTimeString,
      clipboardText: parseDateToLocaleDateTimeString,
      renderTooltip: (cellValue) => cellValue?.toString(),
    },
    note: {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.note',
      label: t('note'),
      width: '300px',
      renderData: (cellValue, row) => {
        return (
          <WfoSubscriptionNoteEdit
            onlyShowOnHover={true}
            endpointName={endpointName}
            queryVariables={searchPayload}
            subscriptionId={row.subscriptionId}
            note={cellValue}
          />
        );
      },
    },
    metadata: {
      columnType: ColumnType.DATA,
      searchPath: 'subscription.metadata',
      label: t('metadata'),
      width: '100px',
      renderData: (value) => <WfoInlineJson data={value} />,
      renderDetails: (value) => value && <WfoJsonCodeBlock data={value} isBasicStyle />,
      renderTooltip: (value) => value && <WfoJsonCodeBlock data={value} isBasicStyle={false} />,
    },
  };

  const tableColumnConfig = overrideDefaultTableColumns(defaultTableColumnConfig);
  const searchPathToProperty = getSearchPathToPropertyMap<SubscriptionSearchListItem>(tableColumnConfig);

  // The search payload is derived entirely from the committed search state, which lives in the URL
  // (queryString, filterString and activeTab params). Changing any of these values (whether via the UI or a
  // browser back/forward that updates the URL) produces a new payload and RTK Query re-runs the search.
  // RTK Query keys the request on the serialized payload, so it needs no memoization.
  const searchPayload: SubscriptionListSearchPayload = buildGraphqlSearchPayload<SubscriptionSearchListItem>({
    searchPathToProperty,
    alwaysRequestedProperties: ALWAYS_REQUESTED_PROPERTIES,
    hiddenColumns,
    dataSorting,
    query: committedQueryString,
    pageSize,
    pageIndex,
    retrieverType,
    filters: addStatusFilterFromTab(committedRuleGroup, selectedTab),
    cursor,
  });

  const { data, currentData, error, isFetching, endpointName } = useGetSubscriptionListSearchQuery(searchPayload);

  useEffect(() => {
    const storedConfig = getStoredTableConfig();
    if (storedConfig) {
      setTableDefaults(storedConfig);
      initPageSize(storedConfig.selectedPageSize);
    }
  }, [getStoredTableConfig, initPageSize]);

  const sortableAndFilterableFieldNames = [...searchPathToProperty.values()].map(String);
  const isSortingAllowed = queryString === '';
  const tableColumnConfigWithSortingAndFiltering =
    mapSortableAndFilterableValuesToTableColumnConfig<SubscriptionSearchListItem>(
      tableColumnConfig,
      isSortingAllowed ? sortableAndFilterableFieldNames : [],
      sortableAndFilterableFieldNames,
    );

  const handleChangeTab = (updatedTab: WfoSubscriptionListTab) => {
    setActiveTab(updatedTab);
    resetPage();
  };

  const subscriptionListItems = data && !isSearchBlocked ? getItemsFromGraphqlResponse(data, selectedTab) : [];

  const totalItems = !isSearchBlocked && (data?.pageInfo?.totalItems || false);
  const hasNextPage = !isSearchBlocked && (data?.pageInfo?.hasNextPage ?? false);
  const nextPageCursor = data?.nextPageCursor ?? undefined;

  // The rows on screen, in display order: the rows the table gets. Only from `currentData`, the result for the
  // current tab and page: while another tab or page loads, `data` still holds the previous rows.
  useWfoAgentPage(
    buildWfoAgentListPage({
      page: 'subscriptions',
      activeTab: selectedTab,
      visible:
        currentData && !isSearchBlocked && !error ?
          [{ kind: 'SUBSCRIPTION', ids: subscriptionListItems.map(({ subscriptionId }) => subscriptionId) }]
        : undefined,
      filtered: !!(committedQueryString || committedFilterString),
      pageIndex,
      pageSize,
      totalItems,
    }),
  );

  const [getSubscriptionListSearchTrigger] = useLazyGetSubscriptionListSearchQuery();
  const { exportData, isExporting } = useTableCsvExport<
    SubscriptionSearchListItem,
    SubscriptionListSearchPayload,
    SubscriptionSearchNode
  >({
    searchPayload,
    fetchPage: (payload) => getSubscriptionListSearchTrigger(payload).unwrap(),
    mapResponse: (response) => getItemsFromGraphqlResponse(response, selectedTab),
    tableColumns: tableColumnConfig,
    hiddenColumns,
    fileName: 'Subscriptions',
  });

  const onShowNextPageFromCursor = () => {
    if (!isFetching) {
      onShowNextPage(nextPageCursor);
    }
  };

  const additionalHiddenColumns: TableColumnKeys<SubscriptionSearchListItem> =
    // only show 'score' when there is an active query or filter
    committedQueryString || committedFilterString ? [] : ['score'];

  // We manually show/hide the score column and shouldn't be configurable by the user.
  const nonEditableColumns: TableColumnKeys<SubscriptionSearchListItem> = ['score'];

  const renderRowDetails = (row: SubscriptionSearchListItem) => (
    <WfoSubscriptionRowDetails
      row={row}
      selectedTab={selectedTab}
      searchPathToProperty={searchPathToProperty}
      tableColumnConfig={tableColumnConfig}
    />
  );

  return (
    <>
      <WfoContentHeader title={<WfoTitleWithWebsocketBadge title={tDetail('title')} />} />

      <WfoFilterTabs
        tabs={subscriptionListTabs}
        selectedTab={selectedTab}
        translationNamespace="subscriptions.tabs"
        onChangeTab={handleChangeTab}
      />
      <EuiSpacer size="l" />
      <WfoStructuredSearchTable<SubscriptionSearchListItem>
        renderRowActions={(subscriptionListItem) => (
          <>
            <WfoMenuSeparator />
            <WfoSubscriptionActions subscriptionId={subscriptionListItem.subscriptionId} />
          </>
        )}
        entityKind={EntityKind.SUBSCRIPTION}
        showAskAgent
        renderRowDetails={renderRowDetails}
        data={subscriptionListItems}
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
        localStorageKey={SUBSCRIPTIONS_TABLE_LOCAL_STORAGE_KEY}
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
        tableColumnConfig={tableColumnConfigWithSortingAndFiltering}
        getColumnSearchFieldName={(field) => getSearchPath(searchPathToProperty, field)}
        pageSize={pageSize}
        onUpdateDataSorting={onUpdateDataSorting}
        setPageSize={onUpdatePageSize}
        totalItems={totalItems}
        hasNextPage={hasNextPage}
        onExportData={exportData}
        bulkEditConfiguration={{ uniqueRowId: 'subscriptionId' }}
        exportDataIsLoading={isExporting}
      />
    </>
  );
};
