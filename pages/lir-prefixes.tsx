import React from 'react';

import { WfoPolicyRenderPageFallback } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfLirPrefixesPage } from '@/components';
import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';

export const LirPrefixesPage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResourceSurf.LIR_PREFIXES}>
        <SurfLirPrefixesPage />
    </WfoPolicyRenderPageFallback>
);
export default LirPrefixesPage;
