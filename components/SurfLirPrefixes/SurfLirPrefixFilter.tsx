import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiComboBox, EuiSpacer, EuiText } from '@elastic/eui';
import { EuiComboBoxOptionOption } from '@elastic/eui/src/components/combo_box/types';

import { LirPrefixFilter } from '@/types';

type FilterCallback = (filters: LirPrefixFilter[]) => void;

interface SurfLirPrefixFilterProps {
    filters: LirPrefixFilter[];
    filterBy: FilterCallback;
    label?: string;
    isLoading?: boolean;
}

export const SurfLirPrefixFilter = ({
    filters,
    filterBy,
    label,
    isLoading,
}: SurfLirPrefixFilterProps) => {
    const t = useTranslations('lirPrefixes');
    const transformFilterToComboOption = (filter: LirPrefixFilter) => ({
        label: filter.name,
        name: filter.name,
    });
    const transformComboOptionToFilter = (option: EuiComboBoxOptionOption) => ({
        name: option.name ?? '',
        selected: true,
        count: 0,
    });
    const selectedFilterNames = filters
        .filter((filter) => filter.selected)
        .map((filter) => filter.name);
    const optionsStatic = filters.map(transformFilterToComboOption);
    const defaultSelection = optionsStatic.filter((f) => {
        return selectedFilterNames.includes(f.name);
    });

    const [selectedOptions, setSelected] =
        useState<EuiComboBoxOptionOption[]>(defaultSelection);

    if (defaultSelection.length > 0 && selectedOptions.length === 0) {
        setSelected(defaultSelection);
    }

    const onChange = (selectedOptions: EuiComboBoxOptionOption[]) => {
        setSelected(selectedOptions);
        filterBy(selectedOptions.map(transformComboOptionToFilter));
    };

    return (
        <>
            {optionsStatic.length && (
                <>
                    <EuiText>
                        <h5>{label}</h5>
                    </EuiText>
                    <EuiSpacer size="s" />
                    <EuiComboBox
                        isLoading={isLoading}
                        fullWidth={true}
                        aria-label="Filter by prefix"
                        placeholder={
                            isLoading ? t('loading') : t('selectPrefixes')
                        }
                        options={optionsStatic}
                        selectedOptions={selectedOptions}
                        onChange={onChange}
                        isClearable={true}
                        data-test-subj="demoComboBox"
                    />
                </>
            )}
        </>
    );
};
