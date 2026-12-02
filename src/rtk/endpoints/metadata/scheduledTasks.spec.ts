import { getScheduledTasksSearchQuery } from './scheduledTasks';

describe('getScheduledTasksSearchQuery()', () => {
  it('puts the requested column keys in the node selection', () => {
    const query = getScheduledTasksSearchQuery(['name', 'trigger'], false);

    expect(query).toContain('query ScheduledTasksSearch(');
    expect(query).toContain('searchEdges {');
    expect(query).toContain('name\n');
    expect(query).toContain('trigger');
    expect(query).not.toContain('nextRunTime');
  });

  it('passes the search to the resolver', () => {
    const query = getScheduledTasksSearchQuery([], false);

    expect(query).toContain('$search: ResourceSearchInput');
    expect(query).toContain('search: $search');
  });

  it('selects the id and row-control fields without a subscription by default', () => {
    const query = getScheduledTasksSearchQuery([], false);

    expect(query).toContain('id\n');
    expect(query).toContain('workflowId\n');
    expect(query).toContain('formInputs');
    expect(query).not.toContain('subscriptionId');
    expect(query).not.toContain('subscriptionDescription');
  });

  it('selects both subscription fields when the subscription is included', () => {
    const query = getScheduledTasksSearchQuery([], true);

    expect(query).toContain('subscriptionId\n');
    expect(query).toContain('subscriptionDescription');
  });

  it('selects the workflow name column key from the schedule node', () => {
    const query = getScheduledTasksSearchQuery(['workflowName'], false);

    expect(query).toContain('workflowName\n');
  });
});
