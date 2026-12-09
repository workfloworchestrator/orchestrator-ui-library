import React, { useContext } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiButton, EuiSpacer } from '@elastic/eui';

import {
  ACTIVE_TASKS_LIST_TABLE_LOCAL_STORAGE_KEY,
  COMPLETED_TASKS_LIST_TABLE_LOCAL_STORAGE_KEY,
  ColumnType,
  WfoFilterTabs,
  WfoIsAllowedToRender,
  WfoStartTaskButtonComboBox,
} from '@/components';
import { PATH_TASKS } from '@/components';
import { ProcessListItem, WfoProcessesList, WfoTitleWithWebsocketBadge } from '@/components';
import { WfoContentHeader } from '@/components/WfoContentHeader/WfoContentHeader';
import { WfoRetrySelectedTasksButton } from '@/components/WfoProcessList/WfoRetrySelectedTasksButton';
import {
  WfoStructuredSearchTableBulkEditConfiguration,
  WfoStructuredSearchTableColumnConfig,
} from '@/components/WfoTable/WfoStructuredSearchTable';
import { PolicyResource } from '@/configuration/policy-resources';
import { ConfirmationDialogContext } from '@/contexts';
import { useCheckEngineStatus, useOrchestratorTheme } from '@/hooks';
import { WfoRefresh } from '@/icons';
import { WfoTasksListTabType, defaultTasksListTabs } from '@/pages';
import { getTasksListTabTypeFromString } from '@/pages/tasks/getTasksListTabTypeFromString';
import { useRetryAllProcessesMutation } from '@/rtk/endpoints/processDetail';

export const WfoTasksListPage = () => {
  const router = useRouter();
  const t = useTranslations('tasks.page');
  const [activeTab, setActiveTab] = useQueryParam('activeTab', withDefault(StringParam, WfoTasksListTabType.ACTIVE));

  const selectedTasksListTab = getTasksListTabTypeFromString(activeTab);

  const localStorageKey =
    selectedTasksListTab === WfoTasksListTabType.ACTIVE ?
      ACTIVE_TASKS_LIST_TABLE_LOCAL_STORAGE_KEY
    : COMPLETED_TASKS_LIST_TABLE_LOCAL_STORAGE_KEY;

  const { theme } = useOrchestratorTheme();
  const { showConfirmDialog } = useContext(ConfirmationDialogContext);
  const [retryAllProcesses] = useRetryAllProcessesMutation();
  const { isEngineRunningNow } = useCheckEngineStatus();

  const handleChangeTasksListTab = (updatedTasksListTab: WfoTasksListTabType) => {
    setActiveTab(updatedTasksListTab);
  };

  if (!selectedTasksListTab) {
    router.replace(PATH_TASKS);
    return null;
  }

  const handleRerunAllButtonClick = async () => {
    if (await isEngineRunningNow()) {
      showConfirmDialog({
        question: t('rerunAllQuestion'),
        onConfirm: () => {
          retryAllProcesses(null);
        },
      });
    }
  };

  // Only the name column differs from the process lists, the rest of the columns and their order are the default
  const handleOverrideTableColumns: (
    defaultTableColumns: WfoStructuredSearchTableColumnConfig<ProcessListItem>,
  ) => WfoStructuredSearchTableColumnConfig<ProcessListItem> = (defaultTableColumns) => ({
    ...defaultTableColumns,
    workflowName: {
      columnType: ColumnType.DATA,
      searchPath: 'process.workflow_name',
      label: t('taskName'),
      renderData: (value, { processId }) => <Link href={`${PATH_TASKS}/${processId}`}>{value}</Link>,
    },
  });

  // Only the active tasks can be retried, bulk edit of the completed tasks has no actions
  const bulkEditConfiguration: WfoStructuredSearchTableBulkEditConfiguration<ProcessListItem> | undefined =
    selectedTasksListTab === WfoTasksListTabType.ACTIVE ?
      {
        uniqueRowId: 'processId',
        renderActions: ({ selectedRows, clearSelection }) => (
          <WfoRetrySelectedTasksButton selectedTasks={selectedRows} onRetryStarted={clearSelection} />
        ),
      }
    : undefined;

  return (
    <>
      <WfoContentHeader title={<WfoTitleWithWebsocketBadge title="Tasks" />}>
        <WfoIsAllowedToRender resource={PolicyResource.TASKS_RETRY_ALL}>
          <EuiButton
            onClick={handleRerunAllButtonClick}
            iconType={() => <WfoRefresh color={theme.colors.textPrimary} />}
          >
            {t('rerunAll')}
          </EuiButton>
        </WfoIsAllowedToRender>
        <WfoIsAllowedToRender resource={PolicyResource.TASKS_CREATE}>
          <WfoStartTaskButtonComboBox />
        </WfoIsAllowedToRender>
      </WfoContentHeader>

      <WfoFilterTabs
        tabs={defaultTasksListTabs}
        translationNamespace="tasks.tabs"
        selectedTab={selectedTasksListTab}
        onChangeTab={handleChangeTasksListTab}
      />
      <EuiSpacer size="xxl" />

      <WfoProcessesList
        localStorageKey={localStorageKey}
        overrideDefaultTableColumns={handleOverrideTableColumns}
        isTask
        statuses={defaultTasksListTabs.find(({ id }) => id === selectedTasksListTab)?.statuses ?? []}
        bulkEditConfiguration={bulkEditConfiguration}
      />
    </>
  );
};
