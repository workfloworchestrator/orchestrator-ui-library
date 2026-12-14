import React from 'react';

import {
    WfoPolicyRenderPageFallback,
    WfoScheduleFormPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';

export const NewSchedulePage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResourceSurf.SCHEDULES}>
        <WfoScheduleFormPage />
    </WfoPolicyRenderPageFallback>
);

export default NewSchedulePage;
