export const NON_TERMINATED_SUBSCRIPTION_STATUSES = [
    'active',
    'disabled',
    'initial',
    'migrating',
    'provisioning',
];

export const FILTER_NON_TERMINATED_VALUE =
    NON_TERMINATED_SUBSCRIPTION_STATUSES.join('-');
