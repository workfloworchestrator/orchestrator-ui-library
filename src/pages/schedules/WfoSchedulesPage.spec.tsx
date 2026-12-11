import React from 'react';

import { act, render } from '@testing-library/react';

import { ToastTypes } from '@/types';
import type { ScheduledTaskDefinition } from '@/types';

import { WfoSchedulesPage } from './WfoSchedulesPage';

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
jest.mock('next/router', () => ({ useRouter: () => ({ pathname: '/schedules', push: jest.fn() }) }));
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
  useLazyGetScheduledTasksSearchQuery: () => [jest.fn()],
}));
jest.mock('@/rtk/endpoints/settings', () => ({ useGetEnvironmentVariablesQuery: jest.fn() }));
jest.mock('@/components/WfoTable/WfoStructuredSearchTable', () => ({
  WfoRowDetails: () => null,
  useTableCsvExport: () => ({ exportData: jest.fn(), isExporting: false }),
}));
jest.mock('@/components/WfoContentHeader/WfoContentHeader', () => ({ WfoContentHeader: () => null }));
jest.mock('@/components', () => ({
  METADATA_SCHEDULES_LOCAL_STORAGE_KEY: 'metadata-schedules',
  PATH_SCHEDULES_NEW: '/schedules/new',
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

describe('WfoSchedulesPage', () => {
  it('shows an error toast when deleting a scheduled task fails', async () => {
    const deleteError = new Error('Delete failed');
    mockDeleteScheduledTask.mockReturnValue({ unwrap: () => Promise.reject(deleteError) });
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    const { getByText } = render(<WfoSchedulesPage />);
    getByText('deleteSchedule').click();
    await act(async () => {
      mockOnConfirm();
    });

    expect(mockDeleteScheduledTask).toHaveBeenCalledWith({ workflowId: 'workflow-id', scheduleId: 'schedule-id' });
    expect(mockShowToastMessage).toHaveBeenCalledWith(ToastTypes.ERROR, '', 'failedDeletingScheduledTask');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to delete scheduled task.', deleteError);
  });

  it.each([
    { hiddenColumns: [], includeSubscription: true },
    { hiddenColumns: ['subscriptionId'], includeSubscription: false },
  ])(
    'sets includeSubscription to $includeSubscription when hidden columns are $hiddenColumns',
    ({ hiddenColumns, includeSubscription }) => {
      mockHiddenColumns = hiddenColumns;

      render(<WfoSchedulesPage />);

      expect(mockGetScheduledTasksSearchQuery).toHaveBeenCalledWith(expect.objectContaining({ includeSubscription }));
    },
  );
});
