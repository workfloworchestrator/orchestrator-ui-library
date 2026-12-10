import React from 'react';

import {
    PolicyResource,
    WfoPolicyRenderPageFallback,
    WfoWorkflowsListPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { overrideProcessListTableColumns } from '@/utils';

export default function WorkflowsPage() {
    return (
        <WfoPolicyRenderPageFallback
            resource={PolicyResource.NAVIGATION_WORKFLOWS}
        >
            <WfoWorkflowsListPage
                overrideDefaultTableColumns={overrideProcessListTableColumns}
            />
        </WfoPolicyRenderPageFallback>
    );
}
