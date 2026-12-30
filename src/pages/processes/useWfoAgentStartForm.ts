import { useWfoAgentPage } from '@/components/WfoAgentChat/WfoAgentPageContext';
import { isSameId } from '@/components/WfoAgentChat/pageContext';

type UseWfoAgentStartFormProps = {
  isTask: boolean;
  /** The workflow the page starts, as the page was given it: only compared with, never published. */
  workflowName: string;
  /** The workflow's name as the workflow metadata query returned it; `undefined` until it has loaded. */
  loadedWorkflowName: string | undefined;
  /** The subscription the page asks for (modify or terminate), if any: only compared with, never published. */
  subscriptionId: string | undefined;
  /** The subscription's ID as the subscription detail query returned it. */
  loadedSubscriptionId: string | undefined;
  /** Loading the workflow or subscription failed, or the page shows an error instead of the form. */
  hasError: boolean;
};

/**
 * Tells the agent which start form is open: the page kind at once, the form once the workflow (and its subscription)
 * have loaded. Only loaded values are published, and only when they are the ones the page asks for: after a move
 * from one form to another the previous results are still on hand until the new ones load. Never a product ID (the
 * page takes it from the URL without loading it) or a value typed in the form.
 */
export const useWfoAgentStartForm = ({
  isTask,
  workflowName,
  loadedWorkflowName,
  subscriptionId,
  loadedSubscriptionId,
  hasError,
}: UseWfoAgentStartFormProps): void => {
  const isWorkflowLoaded = !!loadedWorkflowName && loadedWorkflowName === workflowName;
  const isSubscriptionLoaded = !subscriptionId || isSameId(loadedSubscriptionId, subscriptionId);
  const hasForm = !hasError && isWorkflowLoaded && isSubscriptionLoaded;
  const formSubscriptionId = subscriptionId ? loadedSubscriptionId : undefined;
  useWfoAgentPage({
    page: isTask ? 'new_task' : 'new_workflow',
    ...(hasForm && {
      form: { workflow: loadedWorkflowName, ...(formSubscriptionId && { subscriptionId: formSubscriptionId }) },
    }),
  });
};
