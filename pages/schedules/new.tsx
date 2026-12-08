import React from 'react';

import {
    PolicyResource,
    WfoPolicyRenderPageFallback,
    WfoScheduleFormPage,
} from '@orchestrator-ui/orchestrator-ui-components';

export const NewSchedulePage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResource.NAVIGATION_SCHEDULES}>
        <WfoScheduleFormPage />
    </WfoPolicyRenderPageFallback>
);

export default NewSchedulePage;
