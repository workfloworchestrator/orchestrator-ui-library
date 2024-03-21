import React from 'react';

import {
    OverrideValueRenderFunction,
    OverrideValueRenderProvider,
    WfoSubscriptionDetailPage,
} from '@orchestrator-ui/orchestrator-ui-components';

const SubscriptionDetailPage = () => {
    return (
        <OverrideValueRenderProvider overrideValueRender={overrideValueRender}>
            <WfoSubscriptionDetailPage />
        </OverrideValueRenderProvider>
    );
};

export default SubscriptionDetailPage;

// Todo move this to a separate file
const overrideValueRender: OverrideValueRenderFunction = (key, value) => {
    if (key === 'imsCircuitId') {
        return (
            <>
                <h1>(+)</h1>
                <div css={{ color: 'hotpink' }}>{value}</div>
            </>
        );
    }
    return null;
};
