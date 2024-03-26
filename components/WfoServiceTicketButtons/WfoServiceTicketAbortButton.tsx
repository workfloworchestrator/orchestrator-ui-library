import React, { useContext } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButton } from '@elastic/eui';
import {
    ConfirmationDialogContext,
    WfoXCircleFill,
} from '@orchestrator-ui/orchestrator-ui-components';

import { abortEnabledValues } from '@/components/WfoServiceTicketDetailPage/utils';
import {
    useAbortTicketMutation,
    useCloseTicketWithoutInformMutation,
} from '@/rtk/endpoints/ticketDetail';
import { ServiceTicketProcessState, ServiceTicketWithDetails } from '@/types';

interface WfoServiceTicketAbortButtonProps {
    processState: ServiceTicketProcessState;
    serviceTicket: ServiceTicketWithDetails;
    hasNoInformCustomers: boolean;
}

export const WfoServiceTicketAbortButton = ({
    processState,
    serviceTicket,
    hasNoInformCustomers,
}: WfoServiceTicketAbortButtonProps) => {
    const t = useTranslations('cim.serviceTickets.detail');
    const [abortTicket] = useAbortTicketMutation();
    const [closeTicketWithoutInform] = useCloseTicketWithoutInformMutation();
    const { showConfirmDialog } = useContext(ConfirmationDialogContext);

    const isCloseWithoutInform =
        abortEnabledValues.includes(processState) && hasNoInformCustomers;

    //TODO move to parent ?
    const abortServiceTicket = () => {
        abortTicket({ serviceTicketId: serviceTicket._id });
    };
    const closeServiceTicketWithoutInform = () => {
        closeTicketWithoutInform({ serviceTicket: serviceTicket });
    };

    const handleSubmit = () =>
        showConfirmDialog({
            question: isCloseWithoutInform
                ? t('closeTicketWithoutSendingQuestion')
                : t('abortServiceTicketQuestion'),
            confirmAction: isCloseWithoutInform
                ? closeServiceTicketWithoutInform
                : abortServiceTicket,
        });

    return (
        <>
            <EuiButton
                onClick={handleSubmit}
                iconType={() => <WfoXCircleFill color="currentColor" />}
                color="danger"
                isDisabled={!abortEnabledValues.includes(processState)}
            >
                {isCloseWithoutInform
                    ? t('buttons.closeWithoutSending')
                    : t('buttons.abort')}
            </EuiButton>
        </>
    );
};
