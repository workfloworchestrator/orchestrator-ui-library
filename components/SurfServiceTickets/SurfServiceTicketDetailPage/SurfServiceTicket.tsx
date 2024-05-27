import React, { useState } from 'react';

import { EuiFlexGroup, EuiFlexItem, EuiText } from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicketControls } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketControls';
import { SurfServiceTicketDetailTabs } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketDetailTabs';
import { SurfServiceTicketGeneral } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketGeneral';
import { SurfServiceTicketNotificationLog } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketNotificationLog';
import { SurfServiceTicketSentEmails } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketSentEmails';
import {
    getInformedCustomersWithIndex,
    getUniqueCustomers,
} from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/utils';
import { SERVICE_TICKET_POLLING_INTERVAL } from '@/constants-surf';
import { useGetAppSettingsQuery } from '@/rtk/endpoints/appSettings';
import { useGetTicketDetailQuery } from '@/rtk/endpoints/ticketDetail';
import { ServiceTicketTabIds } from '@/types';

type WfoServiceTicketProps = {
    serviceTicketId: string;
};

export const SurfServiceTicket = ({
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
                        <SurfServiceTicketControls
                            serviceTicketDetail={serviceTicket}
                            uniqueInformCustomers={uniqueCustomersArray}
                        />
                    </EuiFlexGroup>
                    <SurfServiceTicketDetailTabs
                        selectedTabId={selectedTabId}
                        setSelectedTabId={setSelectedTabId}
                        sentEmailsCount={
                            serviceTicket.email_logs?.length ?? '0'
                        }
                    />
                    {selectedTabId === ServiceTicketTabIds.GENERAL_TAB && (
                        <SurfServiceTicketGeneral
                            serviceTicketDetail={serviceTicket}
                            uniqueInformCustomers={uniqueCustomersArray}
                            informCustomersWithIndex={informCustomersWithIndex}
                        />
                    )}
                    {selectedTabId === ServiceTicketTabIds.NOTIFICATION_LOG && (
                        <SurfServiceTicketNotificationLog
                            serviceTicketDetail={serviceTicket}
                        />
                    )}
                    {selectedTabId === ServiceTicketTabIds.SENT_EMAILS && (
                        <SurfServiceTicketSentEmails
                            serviceTicketDetail={serviceTicket}
                        />
                    )}
                </>
            )}
        </>
    );
};
