import React from 'react';

import Link from 'next/link';

import { EuiFlexGroup, EuiFlexItem, EuiLoadingSpinner } from '@elastic/eui';
import {
    WfoWarningTriangle,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { ServiceTicketProcessState, ServiceTicketTransition } from '@/types';

interface WfoTransitionActionBadgeProps {
    transitionAction: ServiceTicketTransition | null;
    processState: ServiceTicketProcessState;
    serviceTicketId: string;
    jiraTicketId: string;
}

export const SurfTransitionActionBadge = ({
    transitionAction,
    processState,
    serviceTicketId,
    jiraTicketId,
}: WfoTransitionActionBadgeProps) => {
    const { theme } = useOrchestratorTheme();
    const { NEW } = ServiceTicketProcessState;

    return (
        <EuiFlexGroup gutterSize={'s'} alignItems={'center'}>
            {transitionAction === null && processState === NEW && (
                <EuiFlexItem>
                    <WfoWarningTriangle
                        color={theme.colors.warningText}
                        width={22}
                        height={22}
                    />
                </EuiFlexItem>
            )}
            {transitionAction === 'relating' && processState === NEW && (
                <EuiFlexItem>
                    <EuiLoadingSpinner
                        css={{ marginLeft: theme.size.xs }}
                        size="m"
                    />
                </EuiFlexItem>
            )}
            <EuiFlexItem>
                <Link href={`${PATH_SERVICE_TICKETS}/${serviceTicketId}`}>
                    {jiraTicketId}
                </Link>
            </EuiFlexItem>
        </EuiFlexGroup>
    );
};
