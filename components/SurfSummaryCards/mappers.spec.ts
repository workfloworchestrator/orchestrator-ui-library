import {
    PATH_SUBSCRIPTIONS,
    ScheduledTaskSearchNode,
    formatDate,
} from '@orchestrator-ui/orchestrator-ui-components';

import { mapScheduledTaskToSummaryCardListItem } from './mappers';

describe('mapScheduledTaskToSummaryCardListItem', () => {
    const nextRunTime = '2027-12-16T16:53:55+00:00';

    it('shows the subscription with the next run time, linking to the subscription', () => {
        const scheduledTask: ScheduledTaskSearchNode = {
            id: 'schedule-id',
            name: '[SD-144146] Maintenance starts for UT0328-UT0814/0001',
            nextRunTime,
            subscriptionId: 'subscription-id',
            subscriptionDescription:
                'Corelink ut045a-jnx-02_ae21--ut001a-jnx-01_ae42',
        };

        expect(mapScheduledTaskToSummaryCardListItem(scheduledTask)).toEqual({
            title: 'Corelink ut045a-jnx-02_ae21--ut001a-jnx-01_ae42',
            value: formatDate(nextRunTime),
            url: `${PATH_SUBSCRIPTIONS}/subscription-id`,
        });
    });

    it('shows the name of a scheduled task without a subscription, without a link', () => {
        const scheduledTask: ScheduledTaskSearchNode = {
            id: 'schedule-id',
            name: 'Clean up tasks',
            nextRunTime,
            subscriptionId: null,
            subscriptionDescription: null,
        };

        expect(mapScheduledTaskToSummaryCardListItem(scheduledTask)).toEqual({
            title: 'Clean up tasks',
            value: formatDate(nextRunTime),
            url: undefined,
        });
    });
});
