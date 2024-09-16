import React, { useState } from 'react';

import { WfoContentHeader } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicketControls } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketControls';
import { SurfServiceTicketDetailTabs } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketDetailTabs';
import { SurfServiceTicketGeneral } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketGeneral';
import { SurfServiceTicketNotificationLog } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketNotificationLog';
import { SurfServiceTicketSentEmails } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfServiceTicketSentEmails';
import { getInformedCustomersWithIndex } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/utils';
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

    return (
        <>
            {serviceTicket?.title_nl && (
                <>
                    <WfoContentHeader title={serviceTicket.title_nl}>
                        <SurfServiceTicketControls
                            serviceTicketDetail={serviceTicket}
                        />
                    </WfoContentHeader>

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
