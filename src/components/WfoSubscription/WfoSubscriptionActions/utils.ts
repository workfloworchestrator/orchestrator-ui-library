import { useEffect, useState } from 'react';

import { getActionItemsByTarget } from '@/components/WfoSubscription/utils/utils';
import { useGetSubscriptionRunningProcessQuery } from '@/rtk';
import { SubscriptionActions, WorkflowTarget } from '@/types';

const SUBSCRIPTION_ACTION_TARGETS = [
  WorkflowTarget.VALIDATE,
  WorkflowTarget.RECONCILE,
  WorkflowTarget.MODIFY,
  WorkflowTarget.TERMINATE,
];

export const RUNNING_WORKFLOW_CLEAR_DELAY_MS = 1000;

export const getActionTargetOfWorkflow = (
  workflowName: string | undefined,
  subscriptionActions: SubscriptionActions | undefined,
): WorkflowTarget | undefined => {
  if (!workflowName) return undefined;
  return SUBSCRIPTION_ACTION_TARGETS.find((target) =>
    getActionItemsByTarget(target, subscriptionActions).some(({ name }) => name === workflowName),
  );
};

const useDebouncedClear = <T>(value: T | undefined, delay: number): T | undefined => {
  const [heldValue, setHeldValue] = useState(value);

  useEffect(() => {
    if (value !== undefined) {
      setHeldValue(value);
      return;
    }
    const timeout = setTimeout(() => setHeldValue(undefined), delay);
    return () => clearTimeout(timeout);
  }, [value, delay]);

  return value ?? heldValue;
};

export const useRunningWorkflowName = (subscriptionId: string, { skip }: { skip: boolean }) => {
  const { currentData, isLoading } = useGetSubscriptionRunningProcessQuery(
    { subscriptionId },
    { skip, refetchOnMountOrArgChange: true },
  );
  const runningWorkflowName = useDebouncedClear(
    currentData?.runningProcess?.workflowName,
    RUNNING_WORKFLOW_CLEAR_DELAY_MS,
  );

  return { runningWorkflowName, isLoading };
};
