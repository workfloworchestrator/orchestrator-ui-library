import React from 'react';

import { act, render } from '@testing-library/react';

import { ToastTypes } from '@/types';
import type { ScheduledTaskDefinition } from '@/types';

import { WfoScheduledTasksPage } from './WfoScheduledTasksPage';

const mockShowToastMessage = jest.fn();
const mockDeleteScheduledTask = jest.fn();
const mockGetScheduledTasksSearchQuery = jest.fn();
let mockOnConfirm: () => void;
let mockHiddenColumns: string[] = [];

type MockStructuredSearchTableProps = {
  renderRowActions: (row: ScheduledTaskDefinition) => React.ReactNode;
};

const scheduledTask: ScheduledTaskDefinition = {
  id: 'schedule-id',
  workflowId: 'workflow-id',
  workflowName: 'workflow-name',
  name: 'schedule-name',
  nextRunTime: '2026-12-02T12:00:00Z',
  trigger: 'interval[1:00:00]',
  subscriptionId: null,
  subscriptionDescription: null,
  formInputs: [],
};

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('next/router', () => ({ useRouter: () => ({ pathname: '/metadata/scheduled-tasks', push: jest.fn() }) }));
jest.mock('@/contexts', () => ({
  ConfirmationDialogContext: jest.requireActual<typeof React>('react').createContext({
    showConfirmDialog: ({ onConfirm }: { onConfirm: () => void }) => {
      mockOnConfirm = onConfirm;
    },
  }),
}));
jest.mock('@/hooks', () => ({
  useStoredTableConfig: () => () => undefined,
  useShowToastMessage: () => ({ showToastMessage: mockShowToastMessage }),
}));
jest.mock('@/rtk', () => ({
  useDeleteScheduledTaskMutation: () => [mockDeleteScheduledTask],
  useGetScheduledTasksSearchQuery: (payload: unknown) => {
    mockGetScheduledTasksSearchQuery(payload);
    return { isFetching: false };
  },
}));
jest.mock('@/rtk/endpoints/settings', () => ({ useGetEnvironmentVariablesQuery: jest.fn() }));
jest.mock('@/components/WfoSubscriptionsList/subscriptionListTabs', () => ({
  parseRuleGroupToFilters: () => undefined,
}));
jest.mock('@/components/WfoTable/WfoStructuredSearchTable', () => ({ WfoRowDetails: () => null }));
jest.mock('./WfoMetadataPageLayout', () => {
  const react = jest.requireActual<typeof React>('react');
  return {
    WfoMetadataPageLayout: ({ children }: React.PropsWithChildren) =>
      react.createElement(react.Fragment, null, children),
  };
});
jest.mock('@/components', () => ({
  METADATA_SCHEDULES_LOCAL_STORAGE_KEY: 'metadata-schedules',
  PATH_METADATA_ADD_SCHEDULE_TASK_FORM: '/metadata/schedule-task-form',
  WfoFirstPartUUID: () => null,
  WfoFormInputsPopover: () => null,
  WfoMenuItem: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button onClick={onClick}>{children}</button>
  ),
  WfoProductBlockBadge: () => null,
  WfoScheduledTasksBadges: () => null,
}));
jest.mock('@/components/WfoTable', () => ({
  WfoStructuredSearchTable: ({ renderRowActions }: MockStructuredSearchTableProps) => renderRowActions(scheduledTask),
  useSearchExport: () => ({ exportData: jest.fn(), isExporting: false }),
  useStructuredSearchState: () => ({
    committedQueryString: '',
    committedFilterString: '',
    retrieverType: 'auto',
    dataSorting: { field: 'name', sortOrder: 'asc' },
    pageSize: 10,
    cursor: undefined,
    isSearchBlocked: false,
    queryString: '',
    filterString: '',
    queryBuilderRuleGroup: undefined,
    isValidFilterString: true,
    hiddenColumns: mockHiddenColumns,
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
    pageIndex: 0,
    loadedPageCount: 1,
    showPage: jest.fn(),
    onShowNextPage: jest.fn(),
    committedRuleGroup: undefined,
  }),
}));

describe('WfoScheduledTasksPage', () => {
  it('shows an error toast when deleting a scheduled task fails', async () => {
    mockDeleteScheduledTask.mockReturnValue({ unwrap: () => Promise.reject(new Error('Delete failed')) });

    const { getByText } = render(<WfoScheduledTasksPage />);
    getByText('deleteSchedule').click();
    await act(async () => {
      mockOnConfirm();
    });

    expect(mockDeleteScheduledTask).toHaveBeenCalledWith({ workflowId: 'workflow-id', scheduleId: 'schedule-id' });
    expect(mockShowToastMessage).toHaveBeenCalledWith(ToastTypes.ERROR, '', 'failedDeletingScheduledTask');
  });

  it.each([
    { hiddenColumns: [], includeSubscription: true },
    { hiddenColumns: ['subscriptionId'], includeSubscription: false },
  ])(
    'sets includeSubscription to $includeSubscription when hidden columns are $hiddenColumns',
    ({ hiddenColumns, includeSubscription }) => {
      mockHiddenColumns = hiddenColumns;

      render(<WfoScheduledTasksPage />);

      expect(mockGetScheduledTasksSearchQuery).toHaveBeenCalledWith(expect.objectContaining({ includeSubscription }));
    },
  );
});
