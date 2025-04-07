import React from 'react';

import { WfoPolicyRenderPageFallback } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicketDetailPage } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketDetailPage';
import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';

export const ServiceTicketDetailPage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResourceSurf.SERVICE_TICKETS}>
        <SurfServiceTicketDetailPage />;
    </WfoPolicyRenderPageFallback>
);

export default ServiceTicketDetailPage;
