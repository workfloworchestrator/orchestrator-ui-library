import React from 'react';

import { capitalize } from 'lodash';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiPanel } from '@elastic/eui';
import { WfoContentHeader } from '@orchestrator-ui/orchestrator-ui-components';

import { CreateServiceTicketPydanticForm } from '@/components/SurfForms/CreateServiceTicketPydanticForm';
import { ServiceTicketType } from '@/types';

export const SurfServiceTicketCreatePage = () => {
    const t = useTranslations('cim.serviceTickets');
    const router = useRouter();
    const { cimTicketType } = router.query as {
        cimTicketType: ServiceTicketType;
    };

    return (
        <>
            <WfoContentHeader
                title={`${t('newServiceTicket')} - ${capitalize(
                    cimTicketType,
                )}`}
            />

            <EuiPanel hasBorder={false}>
                <CreateServiceTicketPydanticForm
                    formKey="create_ticket_form"
                    formId={cimTicketType}
                />
            </EuiPanel>
        </>
    );
};
