import { ProcessRetryableStatuses } from '@/types';
import { listIncludesStatus } from '@/utils';

import type { ProcessListItem } from './WfoProcessesList';

// The permission part of the retry rule is policy, `useIsProcessRetryAllowed` combines the two
export const isProcessRetryable = ({
  userPermissions,
  lastStatus,
}: Pick<ProcessListItem, 'userPermissions' | 'lastStatus'>) =>
  userPermissions?.retryAllowed === true && listIncludesStatus(ProcessRetryableStatuses, lastStatus);
