import { useWfoAgentPage } from '@/components/WfoAgentChat/WfoAgentPageContext';

type UseWfoAgentStartFormProps = {
  isTask: boolean;
  /** The workflow's name as the workflow metadata query returned it; `undefined` until it has loaded. */
  workflowName: string | undefined;
  /** The subscription's ID as the subscription detail query returned it, for a modify or terminate workflow. */
  subscriptionId: string | undefined;
  /** The subscription has loaded, or none is asked for; false while it loads and on an error. */
  isSubscriptionSettled: boolean;
};

/**
 * Tells the agent which start form is open: the page kind at once, the form once the workflow (and its subscription)
 * have loaded. Never a product ID (the page takes it from the URL without loading it) or a value typed in the form.
 */
export const useWfoAgentStartForm = ({
  isTask,
  workflowName,
  subscriptionId,
  isSubscriptionSettled,
}: UseWfoAgentStartFormProps): void => {
  const hasForm = !!workflowName && isSubscriptionSettled;
  useWfoAgentPage({
    page: isTask ? 'new_task' : 'new_workflow',
    ...(hasForm && { form: { workflow: workflowName, ...(subscriptionId && { subscriptionId }) } }),
  });
};
