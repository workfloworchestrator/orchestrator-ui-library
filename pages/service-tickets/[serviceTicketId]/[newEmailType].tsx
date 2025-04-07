import React from 'react';

import { WfoPolicyRenderPageFallback } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicketNewEmailPage } from '@/components/SurfServiceTickets/SurfServiceTicketsNewEmailPage/SurfServiceTicketNewEmailPage';
import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';

export const ServiceTicketDetailPage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResourceSurf.SERVICE_TICKETS}>
        <SurfServiceTicketNewEmailPage />;
    </WfoPolicyRenderPageFallback>
);

export default ServiceTicketDetailPage;
