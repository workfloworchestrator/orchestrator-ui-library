import {
    PATH_SUBSCRIPTIONS,
    ScheduledTaskSearchNode,
    SummaryCardListItem,
    formatDate,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { NmsPlannedWork } from '@/rtk/endpoints/nmsServicePlannedWork';

export const mapPlannedWorkToSummaryCardListItem = (
    plannedWork: NmsPlannedWork,
): SummaryCardListItem => {
    const [plannedWorkType, jiraTicketId] = plannedWork.heading.split(' - ');

    return {
        title:
            jiraTicketId +
            ' - ' +
            (plannedWork.titleEn.length > 0
                ? plannedWork.titleEn
                : plannedWorkType),
        value: formatDate(plannedWork.startDate),
        url: `${PATH_SERVICE_TICKETS}/${plannedWork.id}`,
    };
};

export const mapScheduledTaskToSummaryCardListItem = (
    scheduledTask: ScheduledTaskSearchNode,
): SummaryCardListItem => ({
    title: scheduledTask.subscriptionDescription || scheduledTask.name || '',
    value: formatDate(scheduledTask.nextRunTime),
    url: scheduledTask.subscriptionId
        ? `${PATH_SUBSCRIPTIONS}/${scheduledTask.subscriptionId}`
        : undefined,
});
