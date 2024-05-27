import React from 'react';

import { useRouter } from 'next/router';

import { TreeProvider } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicket } from './SurfServiceTicket';

export const SurfServiceTicketDetailPage = () => {
    const router = useRouter();
    const { serviceTicketId } = router.query;

    return (
        (serviceTicketId && (
            <TreeProvider>
                <SurfServiceTicket
                    serviceTicketId={serviceTicketId as string}
                />
            </TreeProvider>
        )) || <></>
    );
};
