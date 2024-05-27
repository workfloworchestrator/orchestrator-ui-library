import React, { useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiRadioGroup } from '@elastic/eui';
import {
    WfoSubmitModal,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useOverrideImpactMutation } from '@/rtk/endpoints/ticketDetail';
import { Impact, ServiceTicketWithDetails } from '@/types';

export const SurfImpactOverrideModal = ({
    serviceTicketDetail,
    impactedObjectIndex,
    closeAction,
}: {
    serviceTicketDetail: ServiceTicketWithDetails;
    impactedObjectIndex: number;
    closeAction: () => void;
}) => {
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.general.subscriptionImpactTable',
    );
    const impactedObject =
        serviceTicketDetail.impacted_objects[impactedObjectIndex];
    const { theme } = useOrchestratorTheme();

    const [overrideImpact, { isSuccess, isLoading }] =
        useOverrideImpactMutation();

    const initialValue = impactedObject.impact_override;
    const [value, setValue] = useState<Impact>(initialValue);

    const onChange = (newValue: string) => {
        setValue(newValue as Impact);
    };

    const handleSubmit = () => {
        overrideImpact({
            impactOverride: value,
            serviceTicket: serviceTicketDetail,
            impactedObjectIndex: impactedObjectIndex,
        });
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
