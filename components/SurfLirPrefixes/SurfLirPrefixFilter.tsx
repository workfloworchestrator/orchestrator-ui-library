import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiComboBox, EuiSpacer, EuiText } from '@elastic/eui';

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
    console.log('filters', filters);
    const selectedFilterNames = filters
        .filter((filter) => filter.selected)
        .map((filter) => filter.name);
    const optionsStatic = filters.map(transformFilterToComboOption);
    const defaultSelection = optionsStatic.filter((f) => {
        return selectedFilterNames.includes(f.name);
    });

    const [selectedOptions, setSelected] = useState(defaultSelection);

    if (defaultSelection.length > 0 && selectedOptions.length === 0) {
        setSelected(defaultSelection);
    }

    const onChange = (selectedOptions: any[]) => {
        setSelected(selectedOptions);
        filterBy(selectedOptions);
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
