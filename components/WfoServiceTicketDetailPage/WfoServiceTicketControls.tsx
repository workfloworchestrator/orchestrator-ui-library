import React from 'react';

import { EuiFlexGroup, EuiFlexItem } from '@elastic/eui';

import { WfoRestartOpenRelateButton } from '@/components/WfoServiceTicketButtons/WfoRestartOpenRelateButton';
import { WfoServiceTicketAbortButton } from '@/components/WfoServiceTicketButtons/WfoServiceTicketAbortButton';
import { WfoServiceTicketDropdownButton } from '@/components/WfoServiceTicketButtons/WfoServiceTicketDropdownButton';
import { useCimRestartOpenRelate } from '@/hooks/modifyResourceHooks';
import {
    ImpactedCustomer,
    ServiceTicketProcessState,
    ServiceTicketWithDetails,
} from '@/types';

interface WfoServiceTicketControlsProps {
    serviceTicketDetail: ServiceTicketWithDetails;
    uniqueInformCustomers: ImpactedCustomer[];
}

export const WfoServiceTicketControls = ({
    serviceTicketDetail,
    uniqueInformCustomers,
}: WfoServiceTicketControlsProps) => {
    const { mutate } = useCimRestartOpenRelate();

    const {
        process_state: processState,
        transition_action: transitionAction = null,
        type,
        background_logs: backgroundLogs,
    } = serviceTicketDetail;

    const restartOpenRelate = () => mutate(serviceTicketDetail._id);

    const hasNoInformCustomers = uniqueInformCustomers.length === 0;
    const showRestartOpenRelateButton =
        processState === ServiceTicketProcessState.NEW &&
        backgroundLogs.length > 0;

    return (
        <>
            <EuiFlexItem grow={false}>
                <EuiFlexGroup>
                    <WfoServiceTicketAbortButton
                        serviceTicket={serviceTicketDetail}
                        processState={processState}
                        hasNoInformCustomers={hasNoInformCustomers}
                    />
                    <WfoServiceTicketDropdownButton
                        isDisabled={hasNoInformCustomers}
                        processState={processState}
                        type={type}
                    />
                    {showRestartOpenRelateButton && (
                        <WfoRestartOpenRelateButton
                            transitionAction={transitionAction}
                            action={restartOpenRelate}
                        />
                    )}
                </EuiFlexGroup>
            </EuiFlexItem>
        </>
    );
};
