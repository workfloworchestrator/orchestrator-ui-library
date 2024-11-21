import { WfoFilterTab } from '@orchestrator-ui/orchestrator-ui-components';

import { SERVICE_TICKET_FIELD_PROCESS_STATE } from '@/components/SurfServiceTickets/SurfServiceTicketsListPage/serviceTicketListPageUtils';
import {
    ServiceTicketListColumns,
    ServiceTicketProcessState,
    WfoServiceTicketListTab,
} from '@/types';

export const COMPLETED_SERVICE_TICKET_FILTERS = [
    {
        field: SERVICE_TICKET_FIELD_PROCESS_STATE,
        value: `${ServiceTicketProcessState.CLOSED}|${ServiceTicketProcessState.ABORTED}|${ServiceTicketProcessState.CLOSED_WITHOUT_INFORM}`,
    },
];

export const ACTIVE_SERVICE_TICKET_FILTERS = [
    {
        field: SERVICE_TICKET_FIELD_PROCESS_STATE,
        value: `${ServiceTicketProcessState.OPEN}|${ServiceTicketProcessState.OPEN_ACCEPTED}|${ServiceTicketProcessState.UPDATED}|${ServiceTicketProcessState.NEW}|${ServiceTicketProcessState.OPEN_RELATED}`,
    },
];

export const defaultServiceTicketsListTabs: WfoFilterTab<
    WfoServiceTicketListTab,
    ServiceTicketListColumns
>[] = [
    {
        id: WfoServiceTicketListTab.ACTIVE,
        translationKey: 'active',
        alwaysOnFilters: ACTIVE_SERVICE_TICKET_FILTERS,
    },
    {
        id: WfoServiceTicketListTab.COMPLETED,
        translationKey: 'completed',
        alwaysOnFilters: COMPLETED_SERVICE_TICKET_FILTERS,
    },
];
