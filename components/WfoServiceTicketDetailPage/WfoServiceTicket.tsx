import React, { useContext, useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiButton,
    EuiFacetButton,
    EuiFlexGroup,
    EuiFlexItem,
    EuiIcon,
    EuiTab,
    EuiTabs,
    EuiText,
} from '@elastic/eui';
import { EuiNotificationBadge } from '@elastic/eui';
import {
    WfoBell,
    WfoContactEnvelopeFill,
    WfoDropdownButton,
    WfoLoading,
    WfoRefresh,
    WfoXCircleFill,
    useFilterQueryWithRest,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoBackgroundJobsModal } from '@/components/WfoServiceTicketDetailPage/WfoBackgroundJobsModal';
import { WfoServiceTicketNotificationLog } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketNotificationLog';
import { WfoServiceTicketSentEmails } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketSentEmails';
import { CIM_TICKETS_ENDPOINT } from '@/constants-surf';
import { SurfConfigContext } from '@/contexts/SurfConfigContext';
import { useCimRestartOpenRelate } from '@/hooks/modifyResourceHooks';
import {
    ServiceTicketProcessState,
    ServiceTicketTabIds,
    ServiceTicketWithDetails,
} from '@/types';

import { ServiceTicketDropdownItems } from './WfoServiceTicketDropdownItems';
import { WfoServiceTicketGeneral } from './WfoServiceTicketGeneral';
import { abortEnabledValues } from './utils';

type WfoServiceTicketProps = {
    serviceTicketId: string;
};

export const WfoServiceTicket = ({
    serviceTicketId,
}: WfoServiceTicketProps) => {
    const t = useTranslations('cim.serviceTickets.detail');
    const { cimApiBaseUrl } = useContext(SurfConfigContext);
    const [isBackgroundJobModalOpen, setIsBackgroundJobModalOpen] =
        useState(false);
    const { mutate } = useCimRestartOpenRelate();

    const [selectedTabId, setSelectedTabId] = useState<ServiceTicketTabIds>(
        ServiceTicketTabIds.GENERAL_TAB,
    );

    const { data: serviceTicket, isFetching } =
        useFilterQueryWithRest<ServiceTicketWithDetails>(
            cimApiBaseUrl + CIM_TICKETS_ENDPOINT + '/' + serviceTicketId,
            ['serviceTickets', serviceTicketId],
        );

    const onSelectedTabChanged = (id: ServiceTicketTabIds) => {
        setSelectedTabId(id);
    };

    const handleCloseBackgroundJobModal = () =>
        setIsBackgroundJobModalOpen(false);
    const handleOpenBackgroundJobModal = () =>
        setIsBackgroundJobModalOpen(true);

    const WfoDetailPageTabs = ({
        sentEmailsCount,
    }: {
        sentEmailsCount: number;
    }) => {
        const { theme } = useOrchestratorTheme();

        const tabs = [
            {
                id: ServiceTicketTabIds.GENERAL_TAB,
                translationKey: 'tabs.general',
                prepend: <EuiIcon type="devToolsApp" />,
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

    return (
        <>
            {(isFetching && <WfoLoading />) ||
                (serviceTicket && (
                    <>
                        {isBackgroundJobModalOpen && (
                            <WfoBackgroundJobsModal
                                data={serviceTicket.background_logs}
                                closeModal={handleCloseBackgroundJobModal}
                            />
                        )}
                        <EuiFlexGroup
                            css={{ marginBottom: 10 }}
                            justifyContent="spaceBetween"
                            alignItems={'center'}
                        >
                            <EuiFlexItem grow={true}>
                                <EuiText>
                                    <h2>{serviceTicket.title_nl}</h2>
                                </EuiText>
                            </EuiFlexItem>
                            <EuiFlexItem grow={false} style={{ minWidth: 100 }}>
                                <EuiFacetButton
                                    style={{ marginTop: -3 }}
                                    icon={<EuiIcon type="apmTrace" />}
                                    onClick={handleOpenBackgroundJobModal}
                                    quantity={
                                        serviceTicket?.background_logs.length
                                    }
                                >
                                    {t('buttons.backgroundJobLogs')}
                                </EuiFacetButton>
                            </EuiFlexItem>
                            <EuiFlexItem grow={false} style={{ minWidth: 140 }}>
                                <EuiFacetButton
                                    quantity={
                                        serviceTicket?.transition_action ? 1 : 0
                                    }
                                    isSelected={
                                        !!serviceTicket?.transition_action
                                    }
                                >
                                    {t('buttons.activeBackgroundJobs')}
                                </EuiFacetButton>
                            </EuiFlexItem>
                            <EuiFlexItem grow={false}>
                                <EuiFlexGroup>
                                    <EuiFlexItem grow={false}>
                                        <EuiButton
                                            iconType={() => (
                                                <WfoXCircleFill color="currentColor" />
                                            )}
                                            color="danger"
                                            isDisabled={
                                                !abortEnabledValues.includes(
                                                    serviceTicket.process_state,
                                                )
                                            }
                                        >
                                            {t('buttons.abort')}
                                        </EuiButton>
                                    </EuiFlexItem>
                                    <EuiFlexItem grow={false}>
                                        <WfoDropdownButton
                                            label={t('buttons.sendNewEmail')}
                                        >
                                            <ServiceTicketDropdownItems
                                                serviceTicket={serviceTicket}
                                            />
                                        </WfoDropdownButton>
                                    </EuiFlexItem>
                                    {serviceTicket?.process_state ===
                                        ServiceTicketProcessState.NEW && (
                                        <EuiFlexItem
                                            grow={false}
                                            style={{ minWidth: 200 }}
                                        >
                                            <EuiButton
                                                color={'danger'}
                                                iconType={() => (
                                                    <WfoRefresh color="currentColor" />
                                                )}
                                                isDisabled={
                                                    serviceTicket?.transition_action !==
                                                    null
                                                }
                                                isLoading={
                                                    serviceTicket?.transition_action !==
                                                    null
                                                }
                                                size="m"
                                                fill
                                                onClick={() => {
                                                    mutate(serviceTicketId);
                                                }}
                                            >
                                                {t('buttons.restartOpenRelate')}
                                            </EuiButton>
                                        </EuiFlexItem>
                                    )}
                                </EuiFlexGroup>
                            </EuiFlexItem>
                        </EuiFlexGroup>
                        <WfoDetailPageTabs
                            sentEmailsCount={
                                serviceTicket.email_logs
                                    ? serviceTicket.email_logs.length
                                    : '0'
                            }
                        />
                        {selectedTabId === ServiceTicketTabIds.GENERAL_TAB && (
                            <WfoServiceTicketGeneral
                                serviceTicketDetail={serviceTicket}
                            />
                        )}
                        {selectedTabId ===
                            ServiceTicketTabIds.NOTIFICATION_LOG && (
                            <WfoServiceTicketNotificationLog
                                serviceTicketDetail={serviceTicket}
                            />
                        )}
                        {selectedTabId === ServiceTicketTabIds.SENT_EMAILS && (
                            <WfoServiceTicketSentEmails
                                serviceTicketDetail={serviceTicket}
                            />
                        )}
                    </>
                ))}
        </>
    );
};
