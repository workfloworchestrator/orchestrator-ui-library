import React from 'react';

import { useParams } from 'next/navigation';

import { EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import {
    WfoContentHeader,
    snakeToHuman,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SendEmailsPydanticForm } from '@/components/SurfForms/SendEmailsPydanticForm';
import { EmailType } from '@/types';

export const SurfServiceTicketNewEmailPage = () => {
    const { newEmailType } = useParams<{
        serviceTicketId: string;
        newEmailType: EmailType;
    }>();

    return (
        <EuiFlexGroup>
            <EuiFlexItem>
                <WfoContentHeader
                    title={`Send new ${snakeToHuman(newEmailType)} e-mail`}
                />
                <SendEmailsPydanticForm
                    formKey={`${newEmailType}_ticket_form`}
                    formId={newEmailType}
                />
            </EuiFlexItem>
        </EuiFlexGroup>
    );
};
