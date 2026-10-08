import React from 'react';

import { WfoPolicyRenderPageFallback } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsFibersPage } from '@/components/SurfNms/SurfNmsFibers';
import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';

export const FibersPage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResourceSurf.FIBERS}>
        <SurfNmsFibersPage />
    </WfoPolicyRenderPageFallback>
);

export default FibersPage;
