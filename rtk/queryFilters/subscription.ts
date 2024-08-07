import {
    GraphqlFilter,
    Subscription,
} from '@orchestrator-ui/orchestrator-ui-components';

export const noWirelessProductFilter: GraphqlFilter<Subscription> = {
    field: 'product',
    value: '!Wireless',
};
