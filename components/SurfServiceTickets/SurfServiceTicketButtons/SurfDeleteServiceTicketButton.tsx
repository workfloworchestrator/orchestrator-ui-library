import React, { useContext } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonIcon, EuiFlexItem } from '@elastic/eui';
import {
    ConfirmationDialogContext,
    ToastTypes,
    WfoTrash,
    useOrchestratorTheme,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useDeleteTicketMutation } from '@/rtk/endpoints/ticketDetail';
import {
    ServiceTicketProcessState,
    ServiceTicketTransition,
    ServiceTicketTransitionValue,
} from '@/types';

interface WfoDeleteServiceTicketButtonProps {
    transitionAction: ServiceTicketTransition;
    processState: ServiceTicketProcessState;
    serviceTicketId: string;
}

export const SurfDeleteServiceTicketButton = ({
    transitionAction,
    processState,
    serviceTicketId,
}: WfoDeleteServiceTicketButtonProps) => {
    const { theme } = useOrchestratorTheme();
    const [deleteTicket] = useDeleteTicketMutation();
    const { showConfirmDialog } = useContext(ConfirmationDialogContext);
    const { showToastMessage } = useShowToastMessage();
    const t = useTranslations('cim.serviceTickets');

    const deleteAction = () =>
        showConfirmDialog({
            question: t('deleteQuestion'),
            onConfirm: () =>
                deleteTicket({ serviceTicketId })
                    .unwrap()
                    .then(() => {
                        showToastMessage(
                            ToastTypes.SUCCESS,
                            t('toasts.ticketDeleted'),
                            t('toasts.success'),
                        );
                    })
                    .catch((err) => {
                        showToastMessage(
                            ToastTypes.ERROR,
                            t('toasts.failedToDeleteTicket'),
                            t('toasts.error'),
                        );
                        console.error(err);
                    }),
        });

    return (
        (processState === ServiceTicketProcessState.NEW &&
            transitionAction !== ServiceTicketTransitionValue.RELATING && (
                <EuiFlexItem css={{ cursor: 'pointer' }} onClick={deleteAction}>
                    <EuiButtonIcon
                        iconType={() => (
                            <WfoTrash color={theme.colors.primary} />
                        )}
                        aria-label={t('deleteQuestion')}
                    />
                </EuiFlexItem>
            )) || <></>
    );
};
