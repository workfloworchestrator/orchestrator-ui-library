import React from 'react';

import {
    OrchestratorComponentOverride,
    WfoStartPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfCorelinksInMaintenanceSummaryCard } from '@/components/SurfSummaryCards/SurfCorelinksInMaintenanceSummaryCard';

// Page
export function Index() {
    return <WfoStartPage />;
}

export default Index;

// Overrides
export const startPageOverrides: OrchestratorComponentOverride['startPage'] = {
    summaryCardConfigurationOverride: (defaultSummaryCards) => [
        <SurfCorelinksInMaintenanceSummaryCard key="corelinksInMaintenanceSummaryCard" />,
        ...defaultSummaryCards,
    ],
};
