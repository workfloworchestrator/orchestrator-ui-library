import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiButton } from '@elastic/eui';
import { WfoRefresh } from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketTransition } from '@/types';

interface SurfRestartInformButtonProps {
    transitionAction: ServiceTicketTransition | null;
    action: () => void;
}

export const SurfRestartInformButton = ({
    transitionAction,
    action,
}: SurfRestartInformButtonProps) => {
    const t = useTranslations('cim.serviceTickets.detail');
    const isDisabled = transitionAction !== null;

    const handleClick = () => action();

    return (
        <EuiButton
            color={'danger'}
            iconType={() => <WfoRefresh color="currentColor" />}
            isDisabled={isDisabled}
            size="m"
            fill
            onClick={handleClick}
        >
            {t('buttons.restartInform')}
        </EuiButton>
    );
};
