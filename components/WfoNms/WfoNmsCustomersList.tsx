import React from 'react';

import {
    EuiFlexGroup,
    EuiHighlight,
    EuiSelectable,
    EuiText,
} from '@elastic/eui';
import { EuiSelectableOption } from '@elastic/eui/src/components/selectable/selectable_option';
import {
    useGetCustomersWithSubscriptionCountQuery,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

interface OptionData {
    secondaryContent?: string;
}

export const WfoNmsCustomersList = () => {
    const { theme } = useOrchestratorTheme();
    const { data, isLoading } = useGetCustomersWithSubscriptionCountQuery();

    const options: EuiSelectableOption<OptionData>[] =
        data?.map((customer) => {
            return {
                label: customer.fullname,
                searchableLabel: customer.shortcode + customer.fullname,
                data: {
                    secondaryContent: customer.shortcode ?? '',
                },
            };
        }) ?? [];

    const renderCustom = (
        option: EuiSelectableOption<OptionData>,
        searchValue: string,
    ) => {
        return (
            <EuiFlexGroup alignItems="center">
                <EuiText color={theme.colors.primaryText}>
                    <EuiHighlight search={searchValue}>
                        {option.label}
                    </EuiHighlight>
                </EuiText>
                <EuiText size="s">
                    <EuiHighlight search={searchValue}>
                        {option.secondaryContent ?? ''}
                    </EuiHighlight>
                </EuiText>
            </EuiFlexGroup>
        );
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
