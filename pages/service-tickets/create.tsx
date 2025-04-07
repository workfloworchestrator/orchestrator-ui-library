import React from 'react';

import { WfoPolicyRenderPageFallback } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicketCreatePage } from '@/components/SurfServiceTickets/SurfServiceTicketCreatePage/SurfServiceTicketCreatePage';
import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';

export const ServiceTicketCreatePage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResourceSurf.SERVICE_TICKETS}>
        <SurfServiceTicketCreatePage />
    </WfoPolicyRenderPageFallback>
);

export default ServiceTicketCreatePage;
