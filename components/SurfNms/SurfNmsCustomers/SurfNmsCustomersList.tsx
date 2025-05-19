import React from 'react';

import { useRouter } from 'next/router';

import {
    EuiFlexGroup,
    EuiHighlight,
    EuiSelectable,
    EuiSelectableOption,
    EuiText,
} from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_NMS_CUSTOMERS } from '@/constants-surf';
import { useGetCustomersWithSubscriptionsQuery } from '@/rtk/endpoints/customers';

interface SurfNmsCustomersListOption {
    shortcode?: string;
}

export const SurfNmsCustomersList = () => {
    const { theme } = useOrchestratorTheme();
    const { data, isLoading } = useGetCustomersWithSubscriptionsQuery();
    const router = useRouter();

    const handleClickCustomer = (shortcode: string) => {
        router.push(`${PATH_NMS_CUSTOMERS}/${shortcode}`);
    };

    const options: EuiSelectableOption<SurfNmsCustomersListOption>[] =
        data?.map((customer) => {
            return {
                label: customer.fullname,
                searchableLabel: customer.shortcode + customer.fullname,
                title: '',
                data: {
                    shortcode: customer.shortcode ?? '',
                },
            };
        }) ?? [];

    const renderCustom = (
        option: EuiSelectableOption<SurfNmsCustomersListOption>,
        searchValue: string,
    ) => (
        <EuiFlexGroup gutterSize="s" alignItems="center">
            <EuiText color={theme.colors.primaryText}>
                <EuiHighlight search={searchValue}>
                    {`${option.shortcode ?? ''} - ${option.label}`}
                </EuiHighlight>
            </EuiText>
        </EuiFlexGroup>
    );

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
            onChange={(_, __, selectedOption) => {
                if (selectedOption.data?.shortcode) {
                    handleClickCustomer(selectedOption.data.shortcode);
                }
            }}
            renderOption={renderCustom}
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
