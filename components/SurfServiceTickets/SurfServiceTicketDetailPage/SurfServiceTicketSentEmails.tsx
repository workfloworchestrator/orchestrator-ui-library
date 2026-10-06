import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiSpacer, EuiText } from '@elastic/eui';
import { WfoCallOut } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfEmailList } from '@/components/SurfServiceTickets/SurfEmailList/SurfEmailList';
import {
    generateEmailName,
    mapLogEntryToStep,
} from '@/components/SurfServiceTickets/SurfEmailList/utils';
import {
    EmailListItem,
    EmailStep,
    ServiceTicketLogType,
    ServiceTicketProcessState,
    ServiceTicketTransitionValue,
    ServiceTicketType,
    ServiceTicketWithDetails,
} from '@/types';

interface WfoSubscriptionGeneralProps {
    serviceTicketDetail: ServiceTicketWithDetails;
}

export const SurfServiceTicketSentEmails = ({
    serviceTicketDetail,
}: WfoSubscriptionGeneralProps) => {
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.sentEmails',
    );

    const data = [...serviceTicketDetail.email_logs]
        .sort((a, b) => {
            const timeA = new Date(a.entry_time).getTime();
            const timeB = new Date(b.entry_time).getTime();
            return timeA - timeB;
        })
        .map((sentEmail, index, array) => {
            const sentBy =
                serviceTicketDetail.logs.find(
                    (log) => log.log_id === sentEmail.log_id,
                )?.logged_by || '';
            const isSendRfoReport =
                serviceTicketDetail.logs.find(
                    (log) => log.log_id === sentEmail.log_id,
                )?.transition === ServiceTicketTransitionValue.SEND_RFO_REPORT;

            const allUpdateEmails = array.filter(
                (email) => email.log_type === ServiceTicketLogType.UPDATE,
            );
            const slicedUpdateEmails = allUpdateEmails.slice(index);

            return {
                ...sentEmail,
                sentBy: sentBy,
                name: generateEmailName(
                    sentEmail,
                    allUpdateEmails,
                    slicedUpdateEmails.length,
                ),
                isSendRfoReport: isSendRfoReport,
            };
        });

    const steps = data.map((log) => mapLogEntryToStep(log));

    const sendEmailButtons: EmailStep[] = [];
    const sendEmailButton: EmailStep = {
        executed: '',
        name: '',
        sentBy: '',
        emails: [],
        status: null,
        stepId: '',
    };

    if (
        serviceTicketDetail.process_state ===
        ServiceTicketProcessState.OPEN_ACCEPTED
    ) {
        sendEmailButtons.push({
            ...sendEmailButton,
            status: ServiceTicketLogType.OPEN,
        });
    }

    if (
        serviceTicketDetail.process_state === ServiceTicketProcessState.OPEN ||
        serviceTicketDetail.process_state === ServiceTicketProcessState.UPDATED
    ) {
        sendEmailButtons.push(
            {
                ...sendEmailButton,
                status: ServiceTicketLogType.UPDATE,
            },
            {
                ...sendEmailButton,
                status: ServiceTicketLogType.CLOSE,
            },
        );
    }

    const initialStepListItems: EmailListItem[] = [
        ...steps.map((step) => ({
            step,
            isExpanded: false,
            isButton: false,
        })),
        ...sendEmailButtons.map((stepButton) => ({
            step: stepButton,
            isExpanded: false,
            isButton: true,
        })),
    ];

    const [stepListItems, setStepListItems] = useState(initialStepListItems);

    const updateStepListItem = (
        stepListItemToUpdate: EmailListItem,
        updateFunction: (stepListItem: EmailListItem) => EmailListItem,
    ) =>
        setStepListItems(
            stepListItems.map((stepListItem) =>
                stepListItem === stepListItemToUpdate
                    ? updateFunction(stepListItem)
                    : stepListItem,
            ),
        );

    const toggleExpandedStateStepListItem = (stepListItem: EmailListItem) =>
        updateStepListItem(stepListItem, (item) => ({
            ...item,
            isExpanded: !item.isExpanded,
        }));

    const handleExpandStepListItem = (stepListItem: EmailListItem) =>
        updateStepListItem(stepListItem, (item) => ({
            ...item,
            isExpanded: true,
        }));

    const MajorDisruptionNotification = () => {
        return serviceTicketDetail.type ===
            ServiceTicketType.MAJOR_DISRUPTION ? (
            <>
                <WfoCallOut
                    title={t('majorDisruptionNotification')}
                    color="warning"
                    iconType="alert"
                ></WfoCallOut>
                <EuiSpacer />
            </>
        ) : (
            <></>
        );
    };

    return (
        <>
            <EuiSpacer />
            <MajorDisruptionNotification />
            <SurfEmailList
                stepListItems={stepListItems}
                onToggleExpandStepListItem={toggleExpandedStateStepListItem}
                onTriggerExpandStepListItem={handleExpandStepListItem}
            ></SurfEmailList>
            {stepListItems.length === 0 && (
                <EuiText size="m" color="subdued">
                    {t('noEmailsAvailableForThisServiceTicket')}
                </EuiText>
            )}
        </>
    );
};
