import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import {
    ToastTypes,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfRestartInformButton } from '@/components/SurfServiceTickets/SurfServiceTicketButtons/SurfRestartInformButton';
import { SurfRestartOpenRelateButton } from '@/components/SurfServiceTickets/SurfServiceTicketButtons/SurfRestartOpenRelateButton';
import { SurfServiceTicketAbortButton } from '@/components/SurfServiceTickets/SurfServiceTicketButtons/SurfServiceTicketAbortButton';
import { SurfServiceTicketDropdownButton } from '@/components/SurfServiceTickets/SurfServiceTicketButtons/SurfServiceTicketDropdownButton';
import {
    useRestartInformMutation,
    useRestartOpenRelateMutation,
} from '@/rtk/endpoints/ticketDetail';
import { ServiceTicketProcessState, ServiceTicketWithDetails } from '@/types';

interface WfoServiceTicketControlsProps {
    serviceTicketDetail: ServiceTicketWithDetails;
}

export const SurfServiceTicketControls = ({
    serviceTicketDetail,
}: WfoServiceTicketControlsProps) => {
    const { showToastMessage } = useShowToastMessage();
    const t = useTranslations('cim.serviceTickets.toasts');

    const [restartOpenRelate] = useRestartOpenRelateMutation();
    const [restartInform] = useRestartInformMutation();

    const {
        process_state: processState,
        transition_action: transitionAction = null,
        type,
        background_logs: backgroundLogs,
        customers_to_inform: customersToInform,
        logs,
    } = serviceTicketDetail;

    const handleRestartOpenRelate = () =>
        restartOpenRelate({ serviceTicketId: serviceTicketDetail._id })
            .unwrap()
            .then(() => {
                showToastMessage(
                    ToastTypes.SUCCESS,
                    t('openRelateSuccess'),
                    t('success'),
                );
            })
            .catch((err) => {
                showToastMessage(
                    ToastTypes.ERROR,
                    t('openRelateFailed'),
                    t('error'),
                );
                console.error(err);
            });

    const handleRestartInform = () =>
        restartInform({ serviceTicketId: serviceTicketDetail._id })
            .unwrap()
            .then(() => {
                showToastMessage(
                    ToastTypes.SUCCESS,
                    t('informSuccess'),
                    t('success'),
                );
            })
            .catch((err) => {
                showToastMessage(
                    ToastTypes.ERROR,
                    t('informFailed'),
                    t('error'),
                );
                console.error(err);
            });

    const hasNoInformCustomers = customersToInform.length === 0;
    const showRestartOpenRelateButton =
        processState === ServiceTicketProcessState.NEW &&
        backgroundLogs.length > 0;
    const showRestartInformButton =
        logs.length > 0 &&
        !serviceTicketDetail.transition_action &&
        !logs[logs.length - 1].completed;

    return (
        <>
            <EuiFlexItem grow={false}>
                <EuiFlexGroup>
                    <SurfServiceTicketAbortButton
                        serviceTicket={serviceTicketDetail}
                        processState={processState}
                        hasNoInformCustomers={hasNoInformCustomers}
                    />
                    <SurfServiceTicketDropdownButton
                        hasNoInformCustomers={hasNoInformCustomers}
                        processState={processState}
                        type={type}
                    />
                    {showRestartOpenRelateButton && (
                        <SurfRestartOpenRelateButton
                            transitionAction={transitionAction}
                            action={handleRestartOpenRelate}
                        />
                    )}
                    {showRestartInformButton && (
                        <SurfRestartInformButton
                            transitionAction={transitionAction}
                            action={handleRestartInform}
                        />
                    )}
                </EuiFlexGroup>
            </EuiFlexItem>
        </>
    );
};
