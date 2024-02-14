import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiButtonEmpty, EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import {SendEmailPath, ServiceTicketProcessState, ServiceTicketType} from '@/types';

interface ServiceTicketDropdownItemsProps {
    processState: ServiceTicketProcessState;
    ticketType: ServiceTicketType;
}

export const ServiceTicketDropdownItems = ({
    processState,
    ticketType,
}: ServiceTicketDropdownItemsProps) => {
    const { theme } = useOrchestratorTheme();
    const t = useTranslations('cim.serviceTickets.detail');
    const router = useRouter();

    const navigateToNewEmailPage = (sendEmailPath: SendEmailPath) => {
        const currentPath = router.asPath;
        router.push(`${currentPath}/${sendEmailPath}`);
    };

    const buttons = [
        {
            title: t('buttons.sendOpenEmail'),
            isEnabled: processState === ServiceTicketProcessState.OPEN_ACCEPTED,
            path: SendEmailPath.OPEN
        },
        {
            title: t('buttons.sendUpdateEmail'),
            isEnabled:
                processState === ServiceTicketProcessState.OPEN ||
                processState === ServiceTicketProcessState.UPDATED,
            path: SendEmailPath.UPDATE
        },
        {
            title: t('buttons.sendOpenCloseEmail'),
            isEnabled:
                processState === ServiceTicketProcessState.OPEN_ACCEPTED &&
                ticketType === ServiceTicketType.INCIDENT,
            path: SendEmailPath.OPEN_CLOSE
        },
        {
            title: t('buttons.sendCloseEmail'),
            isEnabled:
                processState === ServiceTicketProcessState.OPEN ||
                processState === ServiceTicketProcessState.UPDATED,
            path: SendEmailPath.CLOSE
        },
    ];

    return (
        <EuiFlexGroup
            direction={'column'}
            alignItems={'flexStart'}
            gutterSize={'none'}
            css={{ paddingRight: theme.size.xxxxl }}
        >
            {buttons.map((button, index) => (
                <EuiFlexItem key={index}>
                    <EuiButtonEmpty
                        color={'text'}
                        disabled={!button.isEnabled}
                        onClick={()=>navigateToNewEmailPage(button.path)}
                    >
                        {button.title}
                    </EuiButtonEmpty>
                </EuiFlexItem>
            ))}
        </EuiFlexGroup>
    );
};
