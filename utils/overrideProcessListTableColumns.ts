import type { WfoProcessesListProps } from '@orchestrator-ui/orchestrator-ui-components';

export const overrideProcessListTableColumns: NonNullable<
    WfoProcessesListProps['overrideDefaultTableColumns']
> = (config) => ({
    ...config,
    'customer.fullname': {
        ...config['customer.fullname']!,
        searchPath: 'subscription.customer_name',
    },
    'customer.shortcode': {
        ...config['customer.shortcode']!,
        searchPath: 'subscription.customer_abbreviation',
    },
});
