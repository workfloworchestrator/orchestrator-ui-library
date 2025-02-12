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
import {
    FilterQuery,
    GraphqlQueryVariables,
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useGetCimTicketsGraphQlQuery } from '@/rtk';
import { ServiceTicketListColumns, ServiceTicketProcessState } from '@/types';

export const SurfNonClosedTicketsCallOut = ({
    filters,
}: {
    filters?: FilterQuery<ServiceTicketListColumns>[];
}) => {
    const t = useTranslations('cim.serviceTickets');
    const router = useRouter();

    const serviceTicketListQueryVars: GraphqlQueryVariables<ServiceTicketListColumns> =
        {
            first: NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
            after: 0,
            filterBy: filters,
        };

    const { data } = useGetCimTicketsGraphQlQuery(serviceTicketListQueryVars);
    const serviceTickets = data?.serviceTickets ?? [];

    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const openProcessStates = [
        ServiceTicketProcessState.NEW,
        ServiceTicketProcessState.OPEN,
        ServiceTicketProcessState.OPEN_RELATED,
        ServiceTicketProcessState.OPEN_ACCEPTED,
        ServiceTicketProcessState.UPDATED,
    ];

    const nonClosedTickets =
        serviceTickets.filter(
            (ticket) =>
                openProcessStates.includes(ticket.processState) &&
                oneDayAgo > new Date(ticket.startDate),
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
                                <EuiFlexItem grow={false} key={ticket.id}>
                                    <EuiLink
                                        onClick={() =>
                                            router.push(
                                                `${PATH_SERVICE_TICKETS}/${ticket.id}`,
                                            )
                                        }
                                    >
                                        {ticket.jiraTicketId}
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
