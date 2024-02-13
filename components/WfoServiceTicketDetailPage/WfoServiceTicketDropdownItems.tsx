import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiButtonEmpty, EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketProcessState, ServiceTicketType } from '@/types';

interface ServiceTicketDropdownItemsProps {
    processState: ServiceTicketProcessState;
    type: ServiceTicketType;
}

export const ServiceTicketDropdownItems = ({
    processState,
    type,
}: ServiceTicketDropdownItemsProps) => {
    const { theme } = useOrchestratorTheme();
    const t = useTranslations('cim.serviceTickets.detail');
    const router = useRouter();

    const navigateToNewEmailPage = () => {
        const currentPath = router.asPath;
        router.push(`${currentPath}/new-email`);
    };

    return (
        <EuiFlexGroup
            direction={'column'}
            alignItems={'flexStart'}
            gutterSize={'none'}
            css={{ paddingRight: theme.size.xxxxl }}
        >
            <EuiFlexItem>
                <EuiButtonEmpty
                    color={'text'}
                    isDisabled={
                        !(
                            processState ===
                            ServiceTicketProcessState.OPEN_ACCEPTED
                        )
                    }
                    onClick={navigateToNewEmailPage}
                >
                    {t('buttons.sendOpenEmail')}
                </EuiButtonEmpty>
            </EuiFlexItem>
            <EuiFlexItem>
                <EuiButtonEmpty
                    color={'text'}
                    isDisabled={
                        !(
                            processState === ServiceTicketProcessState.OPEN ||
                            processState === ServiceTicketProcessState.UPDATED
                        )
                    }
                    onClick={navigateToNewEmailPage}
                >
                    {t('buttons.sendUpdateEmail')}
                </EuiButtonEmpty>
            </EuiFlexItem>
            <EuiFlexItem>
                <EuiButtonEmpty
                    color={'text'}
                    isDisabled={
                        !(
                            processState ===
                                ServiceTicketProcessState.OPEN_ACCEPTED &&
                            type === ServiceTicketType.INCIDENT
                        )
                    }
                    onClick={navigateToNewEmailPage}
                >
                    {t('buttons.sendOpenCloseEmail')}
                </EuiButtonEmpty>
            </EuiFlexItem>
            <EuiFlexItem>
                <EuiButtonEmpty
                    color={'text'}
                    isDisabled={
                        !(
                            processState === ServiceTicketProcessState.OPEN ||
                            processState === ServiceTicketProcessState.UPDATED
                        )
                    }
                    onClick={navigateToNewEmailPage}
                >
                    {t('buttons.sendCloseEmail')}
                </EuiButtonEmpty>
            </EuiFlexItem>
        </EuiFlexGroup>
    );
};
