import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiRadioGroup } from '@elastic/eui';
import {
    WfoSubmitModal,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { usePatchImpactedObject } from '@/hooks/modifyResourceHooks';
import { Impact, ServiceTicketWithDetails } from '@/types';

export const WfoImpactOverrideModal = ({
    serviceTicketDetail,
    index,
    closeAction,
}: {
    serviceTicketDetail: ServiceTicketWithDetails;
    index: number;
    closeAction: () => void;
}) => {
    const impactedObject = serviceTicketDetail.impacted_objects[index];
    const [value, setValue] = useState<Impact>(impactedObject.impact_override);
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.general.subscriptionImpactTable',
    );
    const { theme } = useOrchestratorTheme();
    const { mutate, isLoading, isSuccess } = usePatchImpactedObject(
        serviceTicketDetail._id,
    );

    const onChange = (value: string) => {
        setValue(value as Impact);
    };

    const handleSubmit = () => {
        mutate({
            impact_override: value,
            serviceTicket: serviceTicketDetail,
            index: index,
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

    isSuccess && closeAction();

    return (
        <WfoSubmitModal
            title={t('impactOverrideModalTitle')}
            onClose={closeAction}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            isDisabled={value === impactedObject.impact_override}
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
