import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiPageHeader, EuiSpacer } from '@elastic/eui';
import {
    OrchestratorComponentOverride,
    SummaryCard,
    SummaryCardStatus,
    WfoStartPage,
    useWfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';

// Page
export function Index() {
    const { session } = useWfoSession();
    const t = useTranslations('main');
    const username = session?.user?.name || '';

    return (
        <>
            <EuiPageHeader pageTitle={`${t('welcome')} ${username}`} />
            <EuiSpacer />
            <WfoStartPage />
        </>
    );
}

export default Index;

// Overrides
export const startPageOverrides: OrchestratorComponentOverride['startPage'] = {
    summaryCardConfigurationOverride: (defaultSummaryCards) => {
        const corelinksInMaintenance: SummaryCard = {
            headerStatus: SummaryCardStatus.Neutral,
            headerTitle: 'Corelinks in Maintenance', // todo translate
            headerValue: 999,
            listItems: [],
            listTitle: 'TodoListTitle',
        };

        return [...defaultSummaryCards, corelinksInMaintenance];
    },
};
