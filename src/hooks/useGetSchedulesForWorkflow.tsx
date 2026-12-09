import { parseRuleGroupToFilters } from '@/components/WfoTable/WfoStructuredSearchTable/utils';
import { useGetScheduledTasksSearchQuery } from '@/rtk';
import { QueryOperator, ScheduledTaskDefinition } from '@/types';

export type UseGetSchedulesForWorkflowReturnProps = {
  workflowSchedules: ScheduledTaskDefinition['trigger'][];
  isFetching: boolean;
  isError: boolean;
};

// The search caps a page at 100 results. A workflow has a handful of schedules at most (load_schedules allows one
// per workflow), so one page is all there is to show
const MAX_SCHEDULES_OF_A_WORKFLOW = 100;

// The schedules of a workflow: a search on its id, which is the only reference the schedule index has to the workflow
export const useGetSchedulesForWorkflow = (workflowId: ScheduledTaskDefinition['workflowId']) => {
  const { data, isFetching, isError } = useGetScheduledTasksSearchQuery({
    query: '',
    limit: MAX_SCHEDULES_OF_A_WORKFLOW,
    columns: ['trigger'],
    includeSubscription: false,
    filters: parseRuleGroupToFilters({
      combinator: 'and',
      rules: [
        {
          field: 'schedule.workflow_id',
          operator: QueryOperator.EQUALS,
          value: workflowId,
        },
      ],
    }),
  });

  const workflowSchedulesOrEmpty = isFetching ? [] : (data?.searchEdges ?? []);
  const workflowSchedules = workflowSchedulesOrEmpty
    .map(({ node }) => node.trigger ?? '')
    .filter((trigger) => typeof trigger === 'string');

  return { workflowSchedules, isFetching, isError };
};
