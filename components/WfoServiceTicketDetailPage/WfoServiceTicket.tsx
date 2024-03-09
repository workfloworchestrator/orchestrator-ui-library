import React, { useContext, useState } from 'react';

import { EuiFlexGroup, EuiFlexItem, EuiText } from '@elastic/eui';
import {
    WfoLoading,
    useFilterQueryWithRest,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoServiceTicketControls } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketControls';
import { WfoServiceTicketDetailTabs } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketDetailTabs';
import { WfoServiceTicketGeneral } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketGeneral';
import { WfoServiceTicketNotificationLog } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketNotificationLog';
import { WfoServiceTicketSentEmails } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketSentEmails';
import { CIM_TICKETS_ENDPOINT } from '@/constants-surf';
import { SurfConfigContext } from '@/contexts/SurfConfigContext';
import { ServiceTicketTabIds, ServiceTicketWithDetails } from '@/types';

type WfoServiceTicketProps = {
    serviceTicketId: string;
};

export const WfoServiceTicket = ({
    serviceTicketId,
}: WfoServiceTicketProps) => {
    const { theme } = useOrchestratorTheme();
    const { cimApiBaseUrl } = useContext(SurfConfigContext);

    const [selectedTabId, setSelectedTabId] = useState<ServiceTicketTabIds>(
        ServiceTicketTabIds.GENERAL_TAB,
    );

    const { data: serviceTicket, isFetching } =
        useFilterQueryWithRest<ServiceTicketWithDetails>(
            cimApiBaseUrl + CIM_TICKETS_ENDPOINT + '/' + serviceTicketId,
            ['serviceTickets', serviceTicketId],
        );

    return (
        <>
            {(isFetching && <WfoLoading />) ||
                (serviceTicket && (
                    <>
                        <EuiFlexGroup
                            css={{ marginBottom: theme.size.m }}
                            justifyContent="spaceBetween"
                            alignItems="center"
                        >
                            <EuiFlexItem grow={true}>
                                <EuiText>
                                    <h2>{serviceTicket.title_nl}</h2>
                                </EuiText>
                            </EuiFlexItem>
                            <WfoServiceTicketControls
                                serviceTicketDetail={serviceTicket}
                            />
                        </EuiFlexGroup>
                        <WfoServiceTicketDetailTabs
                            selectedTabId={selectedTabId}
                            setSelectedTabId={setSelectedTabId}
                            sentEmailsCount={
                                serviceTicket.email_logs?.length ?? '0'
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
