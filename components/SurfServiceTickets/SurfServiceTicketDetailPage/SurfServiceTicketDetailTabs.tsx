import React from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiNotificationBadge,
    EuiTab,
    EuiTabs,
} from '@elastic/eui';
import {
    WfoBell,
    WfoContactEnvelopeFill,
    WfoCubeSolid,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketTabIds } from '@/types';

interface WfoServiceTicketDetailTabsProps {
    sentEmailsCount: number;
    selectedTabId: ServiceTicketTabIds;
    setSelectedTabId: (id: ServiceTicketTabIds) => void;
}

export const SurfServiceTicketDetailTabs = ({
    sentEmailsCount,
    selectedTabId,
    setSelectedTabId,
}: WfoServiceTicketDetailTabsProps) => {
    const t = useTranslations('cim.serviceTickets.detail');
    const { theme } = useOrchestratorTheme();
    const onSelectedTabChanged = (id: ServiceTicketTabIds) => {
        setSelectedTabId(id);
    };

    const tabs = [
        {
            id: ServiceTicketTabIds.GENERAL_TAB,
            translationKey: 'tabs.general',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoCubeSolid
                            width="18"
                            height="18"
                            color="currentColor"
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
            append: <></>,
        },
        {
            id: ServiceTicketTabIds.NOTIFICATION_LOG,
            translationKey: 'tabs.notificationLog',
            prepend: (
                <div css={{ paddingTop: theme.size.xs }}>
                    <WfoBell width={20} height={20} />
                </div>
            ),
        },
        {
            id: ServiceTicketTabIds.SENT_EMAILS,
            translationKey: 'tabs.sentEmails',
            prepend: (
                <div css={{ paddingTop: theme.size.xs }}>
                    <WfoContactEnvelopeFill />
                </div>
            ),
            append: sentEmailsCount > 0 && (
                <EuiNotificationBadge
                    css={{
                        backgroundColor: theme.colors.primaryText,
                        borderRadius: theme.size.s,
                    }}
                >
                    {sentEmailsCount}
                </EuiNotificationBadge>
            ),
        },
    ];

    return (
        <EuiTabs>
            {tabs.map((tab, index) => (
                <EuiTab
                    key={index}
                    onClick={() => onSelectedTabChanged(tab.id)}
                    isSelected={tab.id === selectedTabId}
                    prepend={tab.prepend}
                    append={tab.append}
                >
                    {t(tab.translationKey)}
                </EuiTab>
            ))}
        </EuiTabs>
    );
};
