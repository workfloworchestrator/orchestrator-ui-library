import { parseRuleGroupToFilters } from '@/components/WfoTable/WfoStructuredSearchTable/utils';
import { useGetScheduledTasksSearchQuery } from '@/rtk';
import { QueryCombinator, QueryOperator, ScheduledTaskDefinition, SortOrder } from '@/types';

export type UseGetSchedulesForWorkflowReturnProps = {
  workflowSchedules: ScheduledTaskDefinition['trigger'][];
  isFetching: boolean;
  isError: boolean;
};

// The search caps a page at 100 results. A workflow has a handful of schedules at most (load_schedules allows one
// per workflow), so one page is all there is to show
const MAX_SCHEDULES_OF_A_WORKFLOW = 100;

const SCHEDULE_WORKFLOW_NAME_SEARCH_PATH = 'schedule.workflow_name';
const SCHEDULE_NEXT_RUN_TIME_SEARCH_PATH = 'schedule.next_run_time';
const SCHEDULE_SUMMARY_COLUMNS: (keyof ScheduledTaskDefinition)[] = ['name', 'nextRunTime'];

// The schedules of a workflow: a search on its id, which is the only reference the schedule index has to the workflow
export const useGetSchedulesForWorkflow = (workflowId: ScheduledTaskDefinition['workflowId']) => {
  const { data, isFetching, isError } = useGetScheduledTasksSearchQuery({
    query: '',
    limit: MAX_SCHEDULES_OF_A_WORKFLOW,
    columns: ['trigger'],
    includeSubscription: false,
    filters: parseRuleGroupToFilters({
      combinator: QueryCombinator.AND,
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

export type UseGetSchedulesForWorkflowNameOptions = {
  limit: number;
  skip?: boolean;
};

export const useGetSchedulesForWorkflowName = (
  workflowName: ScheduledTaskDefinition['workflowName'],
  { limit, skip = false }: UseGetSchedulesForWorkflowNameOptions,
) =>
  useGetScheduledTasksSearchQuery(
    {
      query: '',
      limit,
      columns: SCHEDULE_SUMMARY_COLUMNS,
      includeSubscription: true,
      order_by: { element: SCHEDULE_NEXT_RUN_TIME_SEARCH_PATH, direction: SortOrder.ASC },
      filters: parseRuleGroupToFilters({
        combinator: QueryCombinator.AND,
        rules: [
          {
            field: SCHEDULE_WORKFLOW_NAME_SEARCH_PATH,
            operator: QueryOperator.CONTAINS,
            value: workflowName,
          },
        ],
      }),
    },
    { skip },
  );
