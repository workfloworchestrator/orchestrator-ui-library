import React from 'react';

import { WfoPolicyRenderPageFallback } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicketListPage } from '@/components/SurfServiceTickets/SurfServiceTicketsListPage';
import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';

export const ActiveServiceTicketsPage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResourceSurf.SERVICE_TICKETS}>
        <SurfServiceTicketListPage />
    </WfoPolicyRenderPageFallback>
);

export default ActiveServiceTicketsPage;
