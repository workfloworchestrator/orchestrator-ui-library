import React from 'react';

import {
    PolicyResource,
    WfoPolicyRenderPageFallback,
    WfoSchedulesPage,
} from '@orchestrator-ui/orchestrator-ui-components';

export const SchedulesPage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResource.NAVIGATION_SCHEDULES}>
        <WfoSchedulesPage />
    </WfoPolicyRenderPageFallback>
);

export default SchedulesPage;
