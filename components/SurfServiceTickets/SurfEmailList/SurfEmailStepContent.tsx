import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiPanel,
    EuiSpacer,
    EuiSuperSelect,
    EuiText,
} from '@elastic/eui';
import {
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getStyles } from '@/components/SurfServiceTickets/SurfEmailList/styles';
import { SurfCustomersContactsModal } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfCustomersContactsModal';
import { CustomerWithContacts, CustomerWithEmailsMesssages } from '@/types';

interface WfoEmailStepContentProps {
    customersWithEmails: CustomerWithEmailsMesssages[];
}

export const SurfEmailStepContent = ({
    customersWithEmails,
}: WfoEmailStepContentProps) => {
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.sentEmails',
    );
    const { theme } = useOrchestratorTheme();
    const { recipientButtonStyle } = useWithOrchestratorTheme(getStyles);

    const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
        customersWithEmails[0].customer.customer_id,
    );
    const [isContactsModalOpen, setIsContactsModalOpen] =
        useState<CustomerWithContacts>();

    const onChange = (selectedOption: CustomerWithEmailsMesssages) => {
        setSelectedCustomerId(selectedOption.customer.customer_id);
    };

    const handleCloseContactsModal = () => {
        setIsContactsModalOpen(undefined);
    };

    const mapEmailToOption = (
        customerWithEmails: CustomerWithEmailsMesssages,
    ) => ({
        value: customerWithEmails,
        inputDisplay: (
            <EuiText size="m" css={{ overflowX: 'hidden' }}>
                {customerWithEmails.customer.customer_name}
            </EuiText>
        ),
    });

    const selectedCustomerWithEmails = customersWithEmails.find(
        (customerWithEmails) =>
            customerWithEmails.customer.customer_id === selectedCustomerId,
    );

    const RecipientsButton = () => {
        const recipentsLength = selectedCustomerWithEmails?.to.length ?? 0;
        const recipientsButtonText =
            recipentsLength > 1
                ? `${t('showAll')} ${recipentsLength} ${t('recipients')}`
                : `${t('show')} ${recipentsLength} ${t('recipient')}`;

        return (
            <EuiText
                size="m"
                onClick={() =>
                    setIsContactsModalOpen({
                        name:
                            selectedCustomerWithEmails?.customer
                                .customer_name ?? '',
                        contacts: selectedCustomerWithEmails?.to ?? [],
                    })
                }
                color={theme.colors.primaryText}
                css={recipientButtonStyle}
            >
                {recipientsButtonText}
            </EuiText>
        );
    };
    if (!selectedCustomerWithEmails) {
        return null;
    }
    return (
        <EuiPanel
            color="subdued"
            paddingSize="xl"
            css={{ marginTop: theme.size.m }}
        >
            <EuiFlexGroup wrap={true}>
                <EuiFlexItem
                    grow={1}
                    css={{ minWidth: theme.breakpoint.s / 2 }}
                >
                    <EuiText size="m">
                        <b>{t('customer')}</b>
                    </EuiText>
                    <EuiSpacer size="s" />
                    <EuiSuperSelect
                        fullWidth
                        options={customersWithEmails.map(mapEmailToOption)}
                        valueOfSelected={selectedCustomerWithEmails}
                        onChange={onChange}
                    />
                    <EuiSpacer />
                    <EuiText size="m">
                        <b>{t('recipientsLabel')}</b>
                    </EuiText>
                    <EuiSpacer size="xs" />
                    <RecipientsButton />
                </EuiFlexItem>
                <EuiFlexItem>
                    {selectedCustomerWithEmails.messages.map(
                        (message, index) => (
                            <div key={index}>
                                <EuiPanel
                                    hasBorder={false}
                                    paddingSize={'none'}
                                    css={{
                                        height: theme.breakpoint.m,
                                        overflow: 'auto',
                                        maxWidth: theme.breakpoint.m,
                                    }}
                                    className="eui-scrollBar"
                                    dangerouslySetInnerHTML={{
                                        __html: message ?? '',
                                    }}
                                />
                                <EuiSpacer size="m" />
                            </div>
                        ),
                    )}
                </EuiFlexItem>
            </EuiFlexGroup>
            {isContactsModalOpen && (
                <SurfCustomersContactsModal
                    customerWithContacts={isContactsModalOpen}
                    handleClose={handleCloseContactsModal}
                />
            )}
        </EuiPanel>
    );
};
