import {
    PATH_SUBSCRIPTIONS,
    SubscriptionSummary,
    SummaryCardListItem,
} from '@orchestrator-ui/orchestrator-ui-components';

export const mapInMaintenanceCorelinksToSummaryCardListItem = (
    subscription: SubscriptionSummary,
): SummaryCardListItem => ({
    title: subscription.description,
    value: '',
    url: `${PATH_SUBSCRIPTIONS}/${subscription.subscriptionId}`,
});
