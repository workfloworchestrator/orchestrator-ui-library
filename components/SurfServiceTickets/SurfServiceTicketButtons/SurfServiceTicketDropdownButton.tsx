import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiToolTip } from '@elastic/eui';
import { WfoDropdownButton } from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketDropdownItems } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketDropdownItems';
import { ServiceTicketProcessState, ServiceTicketType } from '@/types';

interface WfoServiceTicketDropdownButtonProps {
    processState: ServiceTicketProcessState;
    type: ServiceTicketType;
    hasNoInformCustomers?: boolean;
}

export const SurfServiceTicketDropdownButton = ({
    processState,
    type,
    hasNoInformCustomers = false,
}: WfoServiceTicketDropdownButtonProps) => {
    const t = useTranslations('cim.serviceTickets.detail');

    const isImpactNotAccepted =
        processState === ServiceTicketProcessState.OPEN_RELATED ||
        processState === ServiceTicketProcessState.NEW;

    const isDisabled = isImpactNotAccepted || hasNoInformCustomers;
    const getToolTipContent = () => {
        if (hasNoInformCustomers && isImpactNotAccepted) {
            return `${t('buttons.noAcceptedImpact')} ${t('buttons.and')} ${t(
                'buttons.noCustomersToInform',
            ).toLowerCase()}`;
        } else if (hasNoInformCustomers) {
            return t('buttons.noCustomersToInform');
        } else if (isImpactNotAccepted) {
            return t('buttons.noAcceptedImpact');
        } else {
            return '';
        }
    };

    return (
        <EuiToolTip
            position="bottom"
            content={getToolTipContent()}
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
