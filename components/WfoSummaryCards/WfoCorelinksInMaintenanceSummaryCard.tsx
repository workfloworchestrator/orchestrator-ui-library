import React from 'react';

import {
    SummaryCardStatus,
    WfoSummaryCard,
} from '@orchestrator-ui/orchestrator-ui-components';

export const WfoCorelinksInMaintenanceSummaryCard = () => {
    // Todo implement data fetching

    return (
        <WfoSummaryCard
            headerTitle={'Corelinks in Maintenance'}
            headerValue={999}
            headerStatus={SummaryCardStatus.Neutral}
            listTitle={'TodoListTitle'}
            listItems={[]}
        />
    );
};
