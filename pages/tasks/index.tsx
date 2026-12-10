import React from 'react';

import {
    PolicyResource,
    WfoPolicyRenderPageFallback,
    WfoTasksListPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { overrideProcessListTableColumns } from '@/utils';

export function TasksPage() {
    return (
        <WfoPolicyRenderPageFallback resource={PolicyResource.NAVIGATION_TASKS}>
            <WfoTasksListPage
                overrideDefaultTableColumns={overrideProcessListTableColumns}
            />
        </WfoPolicyRenderPageFallback>
    );
}

export default TasksPage;
