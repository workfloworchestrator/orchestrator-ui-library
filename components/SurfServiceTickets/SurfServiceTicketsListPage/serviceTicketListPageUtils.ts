import { ServiceTicketListColumns, WfoServiceTicketListTab } from '@/types';

export const serviceTicketListPageUtils = (
    tabId?: string,
): WfoServiceTicketListTab | undefined => {
    if (!tabId) {
        return undefined;
    }

    switch (tabId.toUpperCase()) {
        case WfoServiceTicketListTab.ACTIVE.toString():
            return WfoServiceTicketListTab.ACTIVE;
        case WfoServiceTicketListTab.COMPLETED.toString():
            return WfoServiceTicketListTab.COMPLETED;

        default:
            return undefined;
    }
};

export const SERVICE_TICKET_FIELD_LAST_UPDATE: keyof ServiceTicketListColumns =
    'lastUpdateTime';
export const SERVICE_TICKET_FIELD_PROCESS_STATE: keyof ServiceTicketListColumns =
    'processState';
