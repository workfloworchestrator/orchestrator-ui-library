import React from 'react';

import { useTranslations } from 'next-intl';

import { WfoDropdownButton } from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketDropdownItems } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketDropdownItems';
import { ServiceTicketProcessState, ServiceTicketType } from '@/types';

interface WfoServiceTicketDropdownButtonProps {
    processState: ServiceTicketProcessState;
    type: ServiceTicketType;
}

export const WfoServiceTicketDropdownButton = ({
    processState,
    type,
}: WfoServiceTicketDropdownButtonProps) => {
    const t = useTranslations('cim.serviceTickets.detail');

    return (
        <WfoDropdownButton label={t('buttons.sendNewEmail')}>
            <ServiceTicketDropdownItems
                processState={processState}
                ticketType={type}
            />
        </WfoDropdownButton>
    );
};
