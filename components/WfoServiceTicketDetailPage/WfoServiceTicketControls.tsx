import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiFacetButton,
    EuiFlexGroup,
    EuiFlexItem,
    EuiIcon,
} from '@elastic/eui';

import { WfoRestartOpenRelateButton } from '@/components/WfoServiceTicketButtons/WfoRestartOpenRelateButton';
import { WfoServiceTicketAbortButton } from '@/components/WfoServiceTicketButtons/WfoServiceTicketAbortButton';
import { WfoServiceTicketDropdownButton } from '@/components/WfoServiceTicketButtons/WfoServiceTicketDropdownButton';
import { WfoBackgroundJobsModal } from '@/components/WfoServiceTicketDetailPage/WfoBackgroundJobsModal';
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
    const t = useTranslations('cim.serviceTickets.detail');
    const { mutate } = useCimRestartOpenRelate();

    const {
        process_state: processState,
        transition_action: transitionAction = null,
        background_logs: backgroundLogs,
        type,
    } = serviceTicketDetail;
    const transactionQuantity = transitionAction ? 1 : 0;

    const [isBackgroundJobModalOpen, setIsBackgroundJobModalOpen] =
        useState(false);

    const handleCloseBackgroundJobModal = () =>
        setIsBackgroundJobModalOpen(false);
    const handleOpenBackgroundJobModal = () =>
        setIsBackgroundJobModalOpen(true);

    const restartOpenRelate = () => mutate(serviceTicketDetail._id);

    const isDropdownButtonDisabled = uniqueInformCustomers.length === 0;

    return (
        <>
            {isBackgroundJobModalOpen && (
                <WfoBackgroundJobsModal
                    data={backgroundLogs}
                    closeModal={handleCloseBackgroundJobModal}
                />
            )}
            <EuiFlexItem grow={false} css={{ minWidth: 100 }}>
                <EuiFacetButton
                    style={{ marginTop: -3 }}
                    icon={<EuiIcon type="apmTrace" />}
                    onClick={handleOpenBackgroundJobModal}
                    quantity={backgroundLogs.length}
                >
                    {t('buttons.backgroundJobLogs')}
                </EuiFacetButton>
            </EuiFlexItem>
            <EuiFlexItem grow={false} css={{ minWidth: 140 }}>
                <EuiFacetButton
                    quantity={transactionQuantity}
                    isSelected={!!transitionAction}
                >
                    {t('buttons.activeBackgroundJobs')}
                </EuiFacetButton>
            </EuiFlexItem>
            <EuiFlexItem grow={false}>
                <EuiFlexGroup>
                    <WfoServiceTicketAbortButton processState={processState} />
                    <WfoServiceTicketDropdownButton
                        isDisabled={isDropdownButtonDisabled}
                        processState={processState}
                        type={type}
                    />
                    {processState === ServiceTicketProcessState.NEW && (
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
