import React, { useState } from 'react';

import { EuiFlexGroup, EuiFlexItem, EuiText } from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { WfoServiceTicketControls } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketControls';
import { WfoServiceTicketDetailTabs } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketDetailTabs';
import { WfoServiceTicketGeneral } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketGeneral';
import { WfoServiceTicketNotificationLog } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketNotificationLog';
import { WfoServiceTicketSentEmails } from '@/components/WfoServiceTicketDetailPage/WfoServiceTicketSentEmails';
import {
    getInformedCustomersWithIndex,
    getUniqueCustomers,
} from '@/components/WfoServiceTicketDetailPage/utils';
import { SERVICE_TICKET_POLLING_INTERVAL } from '@/constants-surf';
import { useGetAppSettingsQuery } from '@/rtk/endpoints/appSettings';
import { useGetTicketDetailQuery } from '@/rtk/endpoints/ticketDetail';
import { ServiceTicketTabIds } from '@/types';

type WfoServiceTicketProps = {
    serviceTicketId: string;
};

export const WfoServiceTicket = ({
    serviceTicketId,
}: WfoServiceTicketProps) => {
    const { theme } = useOrchestratorTheme();
    const [selectedTabId, setSelectedTabId] = useState<ServiceTicketTabIds>(
        ServiceTicketTabIds.GENERAL_TAB,
    );

    const { data: serviceTicket } = useGetTicketDetailQuery(
        {
            serviceTicketId: serviceTicketId,
        },
        { pollingInterval: SERVICE_TICKET_POLLING_INTERVAL },
    );
    const { data: cimSettings } = useGetAppSettingsQuery();

    const informCustomersWithIndex = getInformedCustomersWithIndex(
        serviceTicket,
        cimSettings,
    );
    const uniqueCustomersArray = getUniqueCustomers(informCustomersWithIndex);

    return (
        <>
            {serviceTicket?.title_nl && (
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
                            uniqueInformCustomers={uniqueCustomersArray}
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
                            uniqueInformCustomers={uniqueCustomersArray}
                            informCustomersWithIndex={informCustomersWithIndex}
                        />
                    )}
                    {selectedTabId === ServiceTicketTabIds.NOTIFICATION_LOG && (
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
            )}
        </>
    );
};
