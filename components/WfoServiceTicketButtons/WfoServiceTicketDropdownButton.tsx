import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiToolTip } from '@elastic/eui';
import { WfoDropdownButton } from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketDropdownItems } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketDropdownItems';
import { ServiceTicketProcessState, ServiceTicketType } from '@/types';

interface WfoServiceTicketDropdownButtonProps {
    processState: ServiceTicketProcessState;
    type: ServiceTicketType;
    isDisabled?: boolean;
}

export const WfoServiceTicketDropdownButton = ({
    processState,
    type,
    isDisabled = false,
}: WfoServiceTicketDropdownButtonProps) => {
    const t = useTranslations('cim.serviceTickets.detail');

    return (
        <EuiToolTip
            position="bottom"
            content={t('buttons.noCustomersToInform')}
            css={{ display: isDisabled ? 'block' : 'none' }}
        >
            <WfoDropdownButton
                isDisabled={isDisabled}
                label={t('buttons.sendNewEmail')}
            >
                <ServiceTicketDropdownItems
                    processState={processState}
                    ticketType={type}
                />
            </WfoDropdownButton>
        </EuiToolTip>
    );
};
