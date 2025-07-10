import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiButtonEmpty, EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import {
    EmailType,
    ServiceTicketProcessState,
    ServiceTicketType,
} from '@/types';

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

    const navigateToNewEmailPage = (sendEmailPath: EmailType) => {
        const currentPath = router.asPath;
        router.push(`${currentPath}/${sendEmailPath}`);
    };

    const buttons = [
        {
            title: t('buttons.sendOpenEmail'),
            isEnabled: processState === ServiceTicketProcessState.OPEN_ACCEPTED,
            path: EmailType.OPEN,
        },
        {
            title: t('buttons.sendUpdateEmail'),
            isEnabled:
                processState === ServiceTicketProcessState.OPEN ||
                processState === ServiceTicketProcessState.UPDATED,
            path: EmailType.UPDATE,
        },
        {
            title: t('buttons.sendOpenCloseEmail'),
            isEnabled:
                processState === ServiceTicketProcessState.OPEN_ACCEPTED &&
                ticketType !== ServiceTicketType.PLANNED_WORK,
            path: EmailType.OPEN_CLOSE,
        },
        {
            title: t('buttons.sendCloseEmail'),
            isEnabled:
                processState === ServiceTicketProcessState.OPEN ||
                processState === ServiceTicketProcessState.UPDATED,
            path: EmailType.CLOSE,
        },
        {
            title: t('buttons.sendRfoReportEmail'),
            isEnabled:
                processState === ServiceTicketProcessState.CLOSED &&
                ticketType === ServiceTicketType.MAJOR_DISRUPTION,
            path: EmailType.SEND_RFO_REPORT,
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
                        onClick={() => navigateToNewEmailPage(button.path)}
                    >
                        {button.title}
                    </EuiButtonEmpty>
                </EuiFlexItem>
            ))}
        </EuiFlexGroup>
    );
};
