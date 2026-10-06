import React from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiHorizontalRule,
    EuiLoadingSpinner,
    EuiPanel,
    EuiSpacer,
    EuiText,
    EuiTimeline,
    EuiTitle,
} from '@elastic/eui';
import {
    WfoBell,
    WfoCheckmarkCircleFill,
    WfoXCircleFill,
    formatDateCetWithUtc,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfAvatar } from '@/components/SurfAvatar/SurfAvatar';
import {
    ServiceTicketLogType,
    ServiceTicketTransition,
    ServiceTicketWithDetails,
} from '@/types';

interface WfoSubscriptionGeneralProps {
    serviceTicketDetail: ServiceTicketWithDetails;
}

export const SurfServiceTicketNotificationLog = ({
    serviceTicketDetail,
}: WfoSubscriptionGeneralProps) => {
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.notificationLog',
    );
    const { theme } = useOrchestratorTheme();

    const LogStateIcon = ({
        logCompleted,
        transitionAction,
    }: {
        logCompleted: boolean;
        transitionAction?: ServiceTicketTransition;
    }) => {
        switch (true) {
            case logCompleted:
                return <WfoCheckmarkCircleFill color={theme.colors.success} />;
            case transitionAction && transitionAction.length > 0:
                return (
                    <div css={{ width: 24, height: 24 }}>
                        <EuiLoadingSpinner
                            size={'xxl'}
                            css={{ width: 20, height: 20 }}
                        />
                    </div>
                );
            default:
                return <WfoXCircleFill color={theme.colors.danger} />;
        }
    };

    const items = serviceTicketDetail.logs.map((log, index) => {
        return {
            icon: (
                <div css={{ transform: `translateX(${theme.size.m})` }}>
                    <SurfAvatar
                        stepStatus={log.log_type}
                        extraIcon={
                            <LogStateIcon
                                logCompleted={log.completed}
                                transitionAction={
                                    serviceTicketDetail.transition_action
                                }
                            />
                        }
                        icon={<WfoBell />}
                    />
                </div>
            ),
            iconAriaLabel: log.log_type,
            children: (
                <>
                    <EuiPanel color={'subdued'} hasShadow={false}>
                        {log.log_type === ServiceTicketLogType.UPDATE ? (
                            <EuiTitle size="s">
                                <h4>
                                    {log.log_type.toUpperCase()} #{index}
                                </h4>
                            </EuiTitle>
                        ) : (
                            <EuiTitle size="s">
                                <h4>{log.log_type.toUpperCase()}</h4>
                            </EuiTitle>
                        )}
                        <EuiText size="m" color="subdued">
                            {formatDateCetWithUtc(log.entry_time)}
                        </EuiText>
                        <EuiSpacer size={'m'}></EuiSpacer>
                        <EuiText size="m">
                            <b>{t('nl')}:</b> {log.update_nl}
                        </EuiText>
                        <EuiHorizontalRule margin={'xs'} />
                        <EuiText size="m">
                            <b>{t('en')}:</b> {log.update_en}
                        </EuiText>
                    </EuiPanel>
                </>
            ),
        };
    });

    return (
        <>
            <EuiSpacer />
            <EuiTimeline items={items} aria-label={'notification log'} />
            {items.length === 0 && (
                <EuiText size="m" color="subdued">
                    {t('noLogsAvailableForThisServiceTicket')}
                </EuiText>
            )}
        </>
    );
};
