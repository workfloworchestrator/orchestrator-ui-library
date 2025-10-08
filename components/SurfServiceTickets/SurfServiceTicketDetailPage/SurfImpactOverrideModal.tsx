import React, { FC, useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiRadioGroup } from '@elastic/eui';
import {
    ToastTypes,
    WfoSubmitModal,
    useOrchestratorTheme,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useBulkOverrideImpactMutation } from '@/rtk/endpoints/ticketDetail';
import { Impact, ServiceTicketWithDetails } from '@/types';

interface SurfImpactOverrideModalProps {
    serviceTicketDetail: ServiceTicketWithDetails;
    selectedIds: Set<string>;
    setSelectedIds: React.Dispatch<React.SetStateAction<Set<string>>>;
    closeAction: () => void;
}

export const SurfImpactOverrideModal: FC<SurfImpactOverrideModalProps> = ({
    serviceTicketDetail,
    selectedIds,
    setSelectedIds,
    closeAction,
}) => {
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.general.subscriptionImpactTable',
    );
    const { showToastMessage } = useShowToastMessage();
    const { theme } = useOrchestratorTheme();

    const [bulkOverrideImpact, { isSuccess, isLoading }] =
        useBulkOverrideImpactMutation();

    const initialValue =
        selectedIds.size <= 1
            ? serviceTicketDetail.impacted_objects.find(
                  (impactedObject) =>
                      impactedObject.subscription_id ===
                      selectedIds.values().next().value,
              )
            : undefined;
    const initialImpactValue =
        initialValue?.impact_override || initialValue?.impact_aggregate;
    const [value, setValue] = useState(initialImpactValue);

    const onChange = (newValue: string) => {
        setValue(newValue as Impact);
    };

    const handleSubmit = () => {
        if (value) {
            bulkOverrideImpact({
                impactOverride: value,
                serviceTicketId: serviceTicketDetail._id,
                subscriptionIds: selectedIds,
            })
                .unwrap()
                .then(() => {
                    showToastMessage(
                        ToastTypes.SUCCESS,
                        t('successfulImpactOverride'),
                        t('success'),
                    );
                })
                .catch((err) => {
                    showToastMessage(
                        ToastTypes.ERROR,
                        t('errorImpactOverride'),
                        t('error'),
                    );
                    console.error(err);
                });
        }
        setSelectedIds(new Set<string>());
    };

    const options = Object.values(Impact)
        .filter((impact) => impact !== Impact.UNKNOWN)
        .map((impact) => ({
            label: impact,
            id: impact,
            css: {
                color:
                    value === impact
                        ? theme.colors.primary
                        : theme.colors.darkShade,
            },
        }));

    useEffect(() => {
        if (isSuccess) {
            closeAction();
        }
    }, [closeAction, isSuccess]);

    return (
        <WfoSubmitModal
            title={t('impactOverrideModalTitle')}
            onClose={closeAction}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            isDisabled={value === initialValue}
            submitButtonLabel={t('overrideImpactButton')}
        >
            <EuiRadioGroup
                options={options}
                idSelected={value}
                onChange={onChange}
            />
        </WfoSubmitModal>
    );
};
