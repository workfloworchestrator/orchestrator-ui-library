import React, { useState } from 'react';

import { EuiFlexGroup, EuiText } from '@elastic/eui';
import {
    WfoBadge,
    WfoExternalLink,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfBackgroundJobsModal } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfBackgroundJobsModal';
import { BackgroundJobLog } from '@/types';

interface WfoBackgroundJobsProps {
    backgroundLogs: BackgroundJobLog[];
}

export const SurfBackgroundJobLogs = ({
    backgroundLogs,
}: WfoBackgroundJobsProps) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const [isBackgroundJobModalOpen, setIsBackgroundJobModalOpen] =
        useState<boolean>(false);
    const hasBackgroundLogs = backgroundLogs.length > 0;

    const handleCloseBackgroundJobModal = () =>
        setIsBackgroundJobModalOpen(false);
    const handleOpenBackgroundJobModal = () => {
        if (hasBackgroundLogs) {
            setIsBackgroundJobModalOpen(true);
        }
    };

    return (
        <>
            {isBackgroundJobModalOpen && (
                <SurfBackgroundJobsModal
                    data={backgroundLogs}
                    closeModal={handleCloseBackgroundJobModal}
                />
            )}
            <WfoBadge
                color={
                    hasBackgroundLogs
                        ? toSecondaryColor(theme.colors.primary)
                        : toSecondaryColor(theme.colors.lightShade)
                }
                textColor={
                    hasBackgroundLogs
                        ? theme.colors.primaryText
                        : theme.colors.text
                }
            >
                <EuiFlexGroup
                    onClick={handleOpenBackgroundJobModal}
                    alignItems="center"
                    gutterSize="xs"
                    css={
                        hasBackgroundLogs
                            ? {
                                  cursor: 'pointer',
                                  textDecoration: 'none',
                                  '&:hover': {
                                      textDecoration: 'underline',
                                  },
                              }
                            : {}
                    }
                >
                    <EuiText size={'xs'}>
                        <b>{backgroundLogs.length}</b>
                    </EuiText>
                    {hasBackgroundLogs && (
                        <WfoExternalLink
                            color={theme.colors.primaryText}
                            width={16}
                            height={16}
                        />
                    )}
                </EuiFlexGroup>
            </WfoBadge>
        </>
    );
};
