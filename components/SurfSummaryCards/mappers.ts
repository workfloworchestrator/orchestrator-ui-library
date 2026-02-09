import {
    PATH_SUBSCRIPTIONS,
    SubscriptionSummary,
    SummaryCardListItem,
    formatDate,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { NmsPlannedWork } from '@/rtk/endpoints/nmsServicePlannedWork';

export const mapInMaintenanceCorelinksToSummaryCardListItem = (
    subscription: SubscriptionSummary,
): SummaryCardListItem => ({
    title: subscription.description,
    value: '',
    url: `${PATH_SUBSCRIPTIONS}/${subscription.subscriptionId}`,
});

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
