import React from 'react';

import {
    WfoPolicyRenderPageFallback,
    WfoSchedulesPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';

export const SchedulesPage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResourceSurf.SCHEDULES}>
        <WfoSchedulesPage />
    </WfoPolicyRenderPageFallback>
);

export default SchedulesPage;
