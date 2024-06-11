import { WfoServiceTicketListTab } from '@/types';

export const getServiceTicketListTabTypeFromString = (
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
