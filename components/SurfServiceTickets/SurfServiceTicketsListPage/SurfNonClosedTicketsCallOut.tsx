import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import {
    EuiCallOut,
    EuiFlexGroup,
    EuiFlexItem,
    EuiLink,
    EuiSpacer,
} from '@elastic/eui';
import { FilterQuery } from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useGetCimTicketsQuery } from '@/rtk';
import { ServiceTicketDefinition, ServiceTicketProcessState } from '@/types';

export const SurfNonClosedTicketsCallOut = ({
    filters,
}: {
    filters?: FilterQuery<ServiceTicketDefinition>[];
}) => {
    const t = useTranslations('cim.serviceTickets');
    const router = useRouter();
    const { data } = useGetCimTicketsQuery({
        filters: filters,
    });

    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const openProcessStates = [
        ServiceTicketProcessState.OPEN,
        ServiceTicketProcessState.OPEN_RELATED,
        ServiceTicketProcessState.OPEN_ACCEPTED,
    ];

    const nonClosedTickets =
        data?.filter(
            (ticket) =>
                openProcessStates.includes(ticket.process_state) &&
                oneDayAgo > new Date(ticket.start_date),
        ) ?? [];
    if (nonClosedTickets.length < 1) {
        return null;
    } else {
        return (
            <>
                <EuiSpacer size="s" />
                <EuiCallOut
                    title={t('nonClosedWarningTitle')}
                    color="danger"
                    iconType="alert"
                >
                    <p>{t('nonClosedWarningMessage')}</p>
                    <EuiFlexGroup gutterSize={'xs'} direction="column">
                        {nonClosedTickets.map((ticket) => {
                            return (
                                <EuiFlexItem grow={false} key={ticket._id}>
                                    <EuiLink
                                        onClick={() =>
                                            router.push(
                                                `${PATH_SERVICE_TICKETS}/${ticket._id}`,
                                            )
                                        }
                                    >
                                        {ticket.jira_ticket_id}
                                    </EuiLink>
                                </EuiFlexItem>
                            );
                        })}
                    </EuiFlexGroup>
                </EuiCallOut>
            </>
        );
    }
};
