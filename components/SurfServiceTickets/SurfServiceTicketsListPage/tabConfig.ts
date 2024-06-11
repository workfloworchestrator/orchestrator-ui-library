import { WfoFilterTab } from '@orchestrator-ui/orchestrator-ui-components';

import {
    ServiceTicketDefinition,
    ServiceTicketProcessState,
    WfoServiceTicketListTab,
} from '../../../types';

export const defaultServiceTicketsListTabs: WfoFilterTab<
    WfoServiceTicketListTab,
    ServiceTicketDefinition
>[] = [
    {
        id: WfoServiceTicketListTab.ACTIVE,
        translationKey: 'active',
        alwaysOnFilters: [
            {
                field: 'process_state',
                value: ServiceTicketProcessState.OPEN,
            },
            {
                field: 'process_state',
                value: ServiceTicketProcessState.OPEN_ACCEPTED,
            },
            {
                field: 'process_state',
                value: ServiceTicketProcessState.UPDATED,
            },
            {
                field: 'process_state',
                value: ServiceTicketProcessState.NEW,
            },
            {
                field: 'process_state',
                value: ServiceTicketProcessState.OPEN_RELATED,
            },
        ],
    },
    {
        id: WfoServiceTicketListTab.COMPLETED,
        translationKey: 'completed',
        alwaysOnFilters: [
            {
                field: 'process_state',
                value: ServiceTicketProcessState.CLOSED,
            },
            {
                field: 'process_state',
                value: ServiceTicketProcessState.ABORTED,
            },
            {
                field: 'process_state',
                value: ServiceTicketProcessState.CLOSED_WITHOUT_INFORM,
            },
        ],
    },
];
