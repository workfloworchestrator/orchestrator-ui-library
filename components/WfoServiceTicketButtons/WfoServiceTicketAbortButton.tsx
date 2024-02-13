import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiButton } from '@elastic/eui';
import { WfoXCircleFill } from '@orchestrator-ui/orchestrator-ui-components';

import { abortEnabledValues } from '@/components/WfoServiceTicketDetailPage/utils';
import { ServiceTicketProcessState } from '@/types';

interface WfoServiceTicketAbortButtonProps {
    processState: ServiceTicketProcessState;
}

export const WfoServiceTicketAbortButton = ({
    processState,
}: WfoServiceTicketAbortButtonProps) => {
    const t = useTranslations('cim.serviceTickets.detail');
    return (
        <EuiButton
            iconType={() => <WfoXCircleFill color="currentColor" />}
            color="danger"
            isDisabled={!abortEnabledValues.includes(processState)}
        >
            {t('buttons.abort')}
        </EuiButton>
    );
};
