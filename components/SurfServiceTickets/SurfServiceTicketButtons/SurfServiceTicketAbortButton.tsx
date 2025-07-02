import React, { useContext } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButton } from '@elastic/eui';
import {
    ConfirmationDialogContext,
    WfoXCircleFill,
} from '@orchestrator-ui/orchestrator-ui-components';

import { abortEnabledValues } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/utils';
import { useAbortTicketMutation } from '@/rtk/endpoints/ticketDetail';
import { ServiceTicketProcessState, ServiceTicketWithDetails } from '@/types';

interface WfoServiceTicketAbortButtonProps {
    processState: ServiceTicketProcessState;
    serviceTicket: ServiceTicketWithDetails;
}

export const SurfServiceTicketAbortButton = ({
    processState,
    serviceTicket,
}: WfoServiceTicketAbortButtonProps) => {
    const t = useTranslations('cim.serviceTickets.detail');
    const [abortTicket] = useAbortTicketMutation();
    const { showConfirmDialog } = useContext(ConfirmationDialogContext);

    const isAbortEnabled = abortEnabledValues.includes(processState);

    const abortServiceTicket = () => {
        abortTicket({ serviceTicketId: serviceTicket._id });
    };

    const handleSubmit = () => {
        if (!isAbortEnabled) {
            return;
        }

        return showConfirmDialog({
            question: t('abortServiceTicketQuestion'),
            onConfirm: abortServiceTicket,
        });
    };

    return (
        <>
            <EuiButton
                onClick={handleSubmit}
                iconType={() => <WfoXCircleFill color="currentColor" />}
                color="danger"
                isDisabled={!abortEnabledValues.includes(processState)}
            >
                {t('buttons.abort')}
            </EuiButton>
        </>
    );
};
