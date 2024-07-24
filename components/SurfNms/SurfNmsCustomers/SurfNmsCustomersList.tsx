import React from 'react';

import { useRouter } from 'next/router';

import {
    EuiFlexGroup,
    EuiHighlight,
    EuiSelectable,
    EuiSelectableOption,
    EuiText,
} from '@elastic/eui';
import {
    useGetCustomersWithSubscriptionCountQuery,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_NMS_CUSTOMERS } from '@/constants-surf';

interface OptionData {
    secondaryContent?: string;
}

export const SurfNmsCustomersList = () => {
    const { theme } = useOrchestratorTheme();

    const router = useRouter();
    const { data, isLoading } = useGetCustomersWithSubscriptionCountQuery();
    const router = useRouter();

    const handleClickCustomer = (shortcode: string) => {
        router.push(`${PATH_NMS_CUSTOMERS}/${shortcode}`);
    };

    const options: EuiSelectableOption<OptionData>[] =
        data?.map((customer) => {
            return {
                onClick: () => {
                    handleClickCustomer(customer.shortcode);
                },
                label: customer.fullname,
                searchableLabel: customer.shortcode + customer.fullname,
                title: '',
                data: {
                    secondaryContent: customer.shortcode ?? '',
                    customerId: customer.customerId,
                },
            };
        }) ?? [];

    const renderCustom = (
        option: EuiSelectableOption<OptionData>,
        searchValue: string,
    ) => (
        <EuiFlexGroup gutterSize="s" alignItems="center">
            <EuiText color={theme.colors.primaryText}>
                <EuiHighlight search={searchValue}>
                    {`${option.secondaryContent ?? ''} - ${option.label}`}
                </EuiHighlight>
            </EuiText>
        </EuiFlexGroup>
    );

    const navigateToCustomerDetailPage = (customerId: string) => {
        router.push({
            pathname: `${PATH_NMS_CUSTOMERS}/${customerId}`,
        });
    };

    return (
        <EuiSelectable
            aria-label="NMS customers search"
            searchable
            options={options}
            height="full"
            css={{ height: `${theme.base * 4}vh` }}
            listProps={{
                rowHeight: theme.base * 3,
            }}
            renderOption={renderCustom}
            onChange={(options, event, changedOption) =>
                navigateToCustomerDetailPage(changedOption.data?.customerId)
            }
            isLoading={isLoading}
        >
            {(list, search) => (
                <>
                    {search}
                    {list}
                </>
            )}
        </EuiSelectable>
    );
};
