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
import { useActiveCustomersQuery } from '@/rtk/endpoints/nmsCustomers';
import { NmsCustomer } from '@/types';

interface SurfNmsCustomersListOption {
    abbreviation?: string;
}

export const SurfNmsCustomersList = () => {
    const { theme } = useOrchestratorTheme();
    const { data, isLoading } = useActiveCustomersQuery();
    const router = useRouter();

    const handleClickCustomer = (abbreviation: string) => {
        router.push(`${PATH_NMS_CUSTOMERS}/${abbreviation}`);
    };

    const options: EuiSelectableOption<SurfNmsCustomersListOption>[] =
        data?.map((customer: NmsCustomer) => {
            return {
                label: customer.name,
                searchableLabel: customer.abbreviation + customer.name,
                title: '',
                data: {
                    abbreviation: customer.abbreviation ?? '',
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
                    {`${option.abbreviation ?? ''} - ${option.label}`}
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
                if (selectedOption.data?.abbreviation) {
                    handleClickCustomer(selectedOption.data.abbreviation);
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
