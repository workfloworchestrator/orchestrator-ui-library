import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import {
    EuiButtonIcon,
    EuiFlexGroup,
    EuiHighlight,
    EuiSelectable,
    EuiSelectableOption,
    EuiText,
    EuiToolTip,
} from '@elastic/eui';
import {
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getSurfWirelessCustomersListStyles } from '@/components/SurfWireless/styles';
import { useGetWirelessCustomersQuery } from '@/rtk/endpoints/wirelessCustomers';
import { getWirelessCustomerPath } from '@/utils';

interface SurfWirelessCustomerOption {
    shortcode?: string;
}

export const SurfWirelessCustomersList = () => {
    const t = useTranslations('wireless.customers');
    const { theme } = useOrchestratorTheme();
    const { selectableStyle, searchContainerStyle, sortButtonStyle } =
        useWithOrchestratorTheme(getSurfWirelessCustomersListStyles);
    const { data, isLoading } = useGetWirelessCustomersQuery();
    const router = useRouter();
    const [sortAscending, setSortAscending] = useState(true);

    const options: EuiSelectableOption<SurfWirelessCustomerOption>[] =
        data
            ?.map((customer) => ({
                label: customer.fullname,
                searchableLabel: customer.shortcode + customer.fullname,
                title: '',
                data: { shortcode: customer.shortcode ?? '' },
            }))
            .sort((a, b) =>
                sortAscending
                    ? a.label.localeCompare(b.label)
                    : b.label.localeCompare(a.label),
            ) ?? [];

    const renderCustom = (
        option: EuiSelectableOption<SurfWirelessCustomerOption>,
        searchValue: string,
    ) => (
        <EuiFlexGroup gutterSize="s" alignItems="center">
            <EuiText color={theme.colors.link}>
                <EuiHighlight search={searchValue}>
                    {`${option.shortcode ?? ''} - ${option.label}`}
                </EuiHighlight>
            </EuiText>
        </EuiFlexGroup>
    );

    return (
        <EuiSelectable
            aria-label={t('searchAriaLabel')}
            searchable
            options={options}
            height="full"
            css={selectableStyle}
            listProps={{ rowHeight: theme.base * 3 }}
            onChange={(_, __, selectedOption) => {
                if (selectedOption.data?.shortcode) {
                    router.push(
                        getWirelessCustomerPath(selectedOption.data.shortcode),
                    );
                }
            }}
            renderOption={renderCustom}
            isLoading={isLoading}
        >
            {(list, search) => (
                <>
                    <div css={searchContainerStyle}>
                        {search}
                        <div css={sortButtonStyle}>
                            <EuiToolTip
                                content={
                                    sortAscending ? t('sortDesc') : t('sortAsc')
                                }
                            >
                                <EuiButtonIcon
                                    iconType={
                                        sortAscending ? 'sortDown' : 'sortUp'
                                    }
                                    aria-label={
                                        sortAscending
                                            ? t('sortDesc')
                                            : t('sortAsc')
                                    }
                                    onClick={() =>
                                        setSortAscending(!sortAscending)
                                    }
                                />
                            </EuiToolTip>
                        </div>
                    </div>
                    {list}
                </>
            )}
        </EuiSelectable>
    );
};
