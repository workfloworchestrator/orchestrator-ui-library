import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import {
    ToastTypes,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfRestartOpenRelateButton } from '@/components/SurfServiceTickets/SurfServiceTicketButtons/SurfRestartOpenRelateButton';
import { SurfServiceTicketAbortButton } from '@/components/SurfServiceTickets/SurfServiceTicketButtons/SurfServiceTicketAbortButton';
import { SurfServiceTicketDropdownButton } from '@/components/SurfServiceTickets/SurfServiceTicketButtons/SurfServiceTicketDropdownButton';
import { useRestartOpenRelateMutation } from '@/rtk/endpoints/ticketDetail';
import {
    ImpactedCustomer,
    ServiceTicketProcessState,
    ServiceTicketWithDetails,
} from '@/types';

interface WfoServiceTicketControlsProps {
    serviceTicketDetail: ServiceTicketWithDetails;
    uniqueInformCustomers: ImpactedCustomer[];
}

export const SurfServiceTicketControls = ({
    serviceTicketDetail,
    uniqueInformCustomers,
}: WfoServiceTicketControlsProps) => {
    const { showToastMessage } = useShowToastMessage();
    const t = useTranslations('cim.serviceTickets.toasts');

    const [restartOpenRelate] = useRestartOpenRelateMutation();

    const {
        process_state: processState,
        transition_action: transitionAction = null,
        type,
        background_logs: backgroundLogs,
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

    const hasNoInformCustomers = uniqueInformCustomers.length === 0;
    const showRestartOpenRelateButton =
        processState === ServiceTicketProcessState.NEW &&
        backgroundLogs.length > 0;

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
                </EuiFlexGroup>
            </EuiFlexItem>
        </>
    );
};
