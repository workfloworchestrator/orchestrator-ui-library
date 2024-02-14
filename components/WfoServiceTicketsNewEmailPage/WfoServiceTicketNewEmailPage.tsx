import React from 'react';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiPageHeader,
    EuiSpacer,
} from '@elastic/eui';
import {useParams} from "next/navigation";
import {CreateForm} from "@orchestrator-ui/orchestrator-ui-components";

export const WfoServiceTicketNewEmailPage = () => {
    const params = useParams<{newEmailType: string}>()

    return (
        <>
            <EuiSpacer />
            <EuiFlexGroup>
                <EuiFlexItem>
                    <EuiPageHeader pageTitle={`New ${params.newEmailType} e-mail`} />
                    <CreateForm formKey={`${params.newEmailType}_ticket_form`} handleSubmit={() => {}} />
                </EuiFlexItem>
            </EuiFlexGroup>
            <EuiSpacer size="m" />
        </>
    );
};
