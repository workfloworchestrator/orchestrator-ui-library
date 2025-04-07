import React from 'react';

import {
    PolicyResource,
    WfoPolicyRenderPageFallback,
    WfoSettingsPage,
} from '@orchestrator-ui/orchestrator-ui-components';

export function SettingsPage() {
    return (
        <WfoPolicyRenderPageFallback
            resource={PolicyResource.NAVIGATION_SETTINGS}
        >
            <WfoSettingsPage />
        </WfoPolicyRenderPageFallback>
    );
}

export default SettingsPage;
