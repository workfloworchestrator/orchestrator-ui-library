import React from 'react';

import {
    OrchestratorComponentOverride,
    WfoStartPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfCorelinksInMaintenanceSummaryCard } from '@/components/SurfSummaryCards/SurfCorelinksInMaintenanceSummaryCard';
import { SurfPlannedWorksSummaryCard } from '@/components/SurfSummaryCards/SurfPlannedWorksSummaryCard';

// Page
export function Index() {
    return <WfoStartPage />;
}

export default Index;

// Overrides
export const startPageOverrides: OrchestratorComponentOverride['startPage'] = {
    summaryCardConfigurationOverride: (defaultSummaryCards) => [
        <SurfPlannedWorksSummaryCard key="plannedWorksSummaryCard" />,
        <SurfCorelinksInMaintenanceSummaryCard key="corelinksInMaintenanceSummaryCard" />,
        ...defaultSummaryCards,
    ],
};
