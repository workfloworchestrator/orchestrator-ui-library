import React from 'react';

import {
    OrchestratorComponentOverride,
    WfoStartPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfCorelinksInMaintenanceSummaryCard } from '@/components/SurfSummaryCards/SurfCorelinksInMaintenanceSummaryCard';
import { SurfPlannedWorksSummaryCard } from '@/components/SurfSummaryCards/SurfPlannedWorksSummaryCard';
import { SurfScheduledCorelinkMaintenanceSummaryCard } from '@/components/SurfSummaryCards/SurfScheduledCorelinkMaintenanceSummaryCard';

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
        <SurfScheduledCorelinkMaintenanceSummaryCard key="scheduledCorelinkMaintenanceSummaryCard" />,
        ...defaultSummaryCards,
    ],
};
