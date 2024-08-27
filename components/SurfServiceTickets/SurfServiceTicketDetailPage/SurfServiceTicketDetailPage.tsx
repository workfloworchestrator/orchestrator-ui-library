import React from 'react';

import { useRouter } from 'next/router';

import { SurfServiceTicket } from './SurfServiceTicket';

export const SurfServiceTicketDetailPage = () => {
    const router = useRouter();
    const { serviceTicketId } = router.query;

    return (
        (serviceTicketId && (
            <SurfServiceTicket serviceTicketId={serviceTicketId as string} />
        )) || <></>
    );
};
