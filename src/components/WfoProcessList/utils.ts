import { Process, ProcessDoneStatuses, ProcessRetryableStatuses, ProcessStatus } from '@/types';
import { listIncludesStatus } from '@/utils';

export type ProcessListRow = Pick<
  Process,
  'processId' | 'workflowName' | 'lastStatus' | 'workflowTarget' | 'isTask' | 'userPermissions'
>;

// The permission part of the retry rule is policy, `useIsProcessRetryAllowed` combines the two
export const isProcessRetryable = ({
  userPermissions,
  lastStatus,
}: Pick<ProcessListRow, 'userPermissions' | 'lastStatus'>) =>
  userPermissions?.retryAllowed === true && listIncludesStatus(ProcessRetryableStatuses, lastStatus);

export const isProcessAbortable = ({ lastStatus }: Pick<ProcessListRow, 'lastStatus'>) =>
  !listIncludesStatus(ProcessDoneStatuses, lastStatus);

export const isProcessDeletable = ({ isTask, lastStatus }: Pick<ProcessListRow, 'isTask' | 'lastStatus'>) =>
  isTask && !listIncludesStatus([ProcessStatus.RUNNING], lastStatus);
