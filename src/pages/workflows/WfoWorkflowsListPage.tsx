import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiSpacer } from '@elastic/eui';

import {
  ACTIVE_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY,
  ACTIVE_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
  COMPLETED_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY,
  COMPLETED_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
  PATH_WORKFLOWS,
} from '@/components';
import {
  ProcessStructuredSearchListItem,
  WfoBulkProcessAction,
  WfoBulkProcessActions,
  WfoFilterTabs,
  WfoProcessesStructuredSearchList,
  WfoProcessesStructuredSearchListProps,
  WfoStructuredSearchTableBulkEditConfiguration,
  WfoTitleWithWebsocketBadge,
} from '@/components';
import { WfoContentHeader } from '@/components/WfoContentHeader/WfoContentHeader';

import { getWorkflowsListTabTypeFromString } from './getWorkflowsListTabTypeFromString';
import { WfoWorkflowsListTabType, defaultWorkflowsStructuredSearchListTabs } from './tabConfig';

const bulkProcessActionsPerTab: Record<WfoWorkflowsListTabType, WfoBulkProcessAction[]> = {
  [WfoWorkflowsListTabType.ACTIVE]: ['retry', 'abort', 'note'],
  [WfoWorkflowsListTabType.COMPLETED]: ['note'],
};

export type WfoWorkflowsListPageProps = {
  overrideDefaultTableColumns?: WfoProcessesStructuredSearchListProps['overrideDefaultTableColumns'];
};

export const WfoWorkflowsListPage = ({ overrideDefaultTableColumns }: WfoWorkflowsListPageProps) => {
  const router = useRouter();
  const t = useTranslations('workflows.index');
  const [activeTab, setActiveTab] = useQueryParam(
    'activeTab',
    withDefault(StringParam, WfoWorkflowsListTabType.ACTIVE),
  );

  const selectedWorkflowsListTab = getWorkflowsListTabTypeFromString(activeTab);

  const localStorageKey =
    selectedWorkflowsListTab === WfoWorkflowsListTabType.ACTIVE ?
      ACTIVE_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY
    : COMPLETED_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY;

  const legacyLocalStorageKey =
    selectedWorkflowsListTab === WfoWorkflowsListTabType.ACTIVE ?
      ACTIVE_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY
    : COMPLETED_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY;

  const handleChangeWorkflowsListTab = (updatedWorkflowsListTab: WfoWorkflowsListTabType) => {
    setActiveTab(updatedWorkflowsListTab);
  };

  if (!selectedWorkflowsListTab) {
    router.replace(PATH_WORKFLOWS);
    return null;
  }

  const bulkEditConfiguration: WfoStructuredSearchTableBulkEditConfiguration<ProcessStructuredSearchListItem> = {
    uniqueRowId: 'processId',
    renderActions: ({ selectedRows, clearSelection }) => (
      <WfoBulkProcessActions
        actions={bulkProcessActionsPerTab[selectedWorkflowsListTab]}
        translationNamespace="workflows.bulkActions"
        selectedProcesses={selectedRows}
        onActionDone={clearSelection}
      />
    ),
  };

  return (
    <>
      <WfoContentHeader title={<WfoTitleWithWebsocketBadge title={t('title')} />} />

      <WfoFilterTabs
        tabs={defaultWorkflowsStructuredSearchListTabs}
        translationNamespace="workflows.tabs"
        selectedTab={selectedWorkflowsListTab}
        onChangeTab={handleChangeWorkflowsListTab}
      />
      <EuiSpacer size="xxl" />

      <WfoProcessesStructuredSearchList
        isTask={false}
        statuses={
          defaultWorkflowsStructuredSearchListTabs.find(({ id }) => id === selectedWorkflowsListTab)?.statuses ?? []
        }
        excludeStatuses={
          defaultWorkflowsStructuredSearchListTabs.find(({ id }) => id === selectedWorkflowsListTab)?.excludeStatuses
        }
        localStorageKey={localStorageKey}
        legacyLocalStorageKey={legacyLocalStorageKey}
        overrideDefaultTableColumns={overrideDefaultTableColumns}
        bulkEditConfiguration={bulkEditConfiguration}
      />
    </>
  );
};
