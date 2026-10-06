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
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getCustomerDetailPath } from '@/constants-surf';
import { useGetCustomersWithSubscriptionsQuery } from '@/rtk/endpoints/customers';

interface SurfNmsCustomersListOption {
    shortcode?: string;
}

export const SurfNmsCustomersList = () => {
    const t = useTranslations('nms.customers');
    const { theme } = useOrchestratorTheme();
    const { data, isLoading } = useGetCustomersWithSubscriptionsQuery();
    const router = useRouter();
    const [sortAscending, setSortAscending] = useState(true);

    const handleClickCustomer = (shortcode: string) => {
        router.push(getCustomerDetailPath(shortcode));
    };

    const options: EuiSelectableOption<SurfNmsCustomersListOption>[] =
        data
            ?.map((customer) => {
                return {
                    label: customer.fullname,
                    searchableLabel: customer.shortcode + customer.fullname,
                    title: '',
                    data: {
                        shortcode: customer.shortcode ?? '',
                    },
                };
            })
            .sort((a, b) =>
                sortAscending
                    ? a.label.localeCompare(b.label)
                    : b.label.localeCompare(a.label),
            ) ?? [];

    const renderCustom = (
        option: EuiSelectableOption<SurfNmsCustomersListOption>,
        searchValue: string,
    ) => (
        <EuiFlexGroup gutterSize="s" alignItems="center">
            <EuiText size="m" color={theme.colors.link}>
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
                // EUI 122 renders a checkbox indicator for unselected options in
                // multi-select EuiSelectables; EUI 113 rendered an `empty` icon,
                // i.e. nothing visible.
                showIcons: false,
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
                    <div css={{ position: 'relative' }}>
                        {search}
                        <div
                            css={{
                                position: 'absolute',
                                right: theme.size.s,
                                top: '50%',
                                transform: 'translateY(-50%)',
                            }}
                        >
                            <EuiToolTip
                                content={
                                    sortAscending
                                        ? t('sort_desc')
                                        : t('sort_asc')
                                }
                            >
                                <EuiButtonIcon
                                    iconType={
                                        sortAscending ? 'sortDown' : 'sortUp'
                                    }
                                    aria-label={
                                        sortAscending
                                            ? t('sort_desc')
                                            : t('sort_asc')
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
