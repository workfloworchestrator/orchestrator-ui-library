import React, { useEffect, useMemo, useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiButtonEmpty,
    EuiComboBox,
    EuiFlexGroup,
    EuiFlexItem,
    EuiText,
} from '@elastic/eui';
import { EuiComboBoxOptionOption } from '@elastic/eui/src/components/combo_box/types';

import { LirPrefixFilter } from '@/types';

interface SurfLirPrefixFilterProps {
    filters: LirPrefixFilter[] | undefined;
    filterBy: (filters: LirPrefixFilter[]) => void;
    label?: string;
    isLoading?: boolean;
    selectAllDefault?: boolean;
}

export const SurfLirPrefixFilter = ({
    filters,
    filterBy,
    label,
    isLoading,
    selectAllDefault = false,
}: SurfLirPrefixFilterProps) => {
    const [filtered, setFiltered] = useState(false);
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
        ?.filter((filter) => filter.selected)
        .map((filter) => filter.name);

    const optionsStatic = useMemo(() => {
        return filters?.map(transformFilterToComboOption) ?? [];
    }, [filters]);

    const defaultSelection = optionsStatic?.filter((filter) => {
        return selectedFilterNames?.includes(filter.name);
    });

    const [selectedOptions, setSelected] =
        useState<EuiComboBoxOptionOption[]>(defaultSelection);

    const onChange = (selected: EuiComboBoxOptionOption[]) => {
        setSelected(selected);
        filterBy(selected.map(transformComboOptionToFilter));
    };
    const onSelectAll = () => {
        setSelected(optionsStatic);
        filterBy(optionsStatic.map(transformComboOptionToFilter));
    };
    const onRemoveAll = () => {
        setSelected([]);
        filterBy([]);
    };

    useEffect(() => {
        if (!filtered && optionsStatic.length > 0 && selectAllDefault) {
            setFiltered(true);
            setSelected(optionsStatic);
            filterBy(optionsStatic.map(transformComboOptionToFilter));
        }
    }, [filters, filtered, optionsStatic, filterBy, selectAllDefault]);

    const allSelected = selectedOptions.length === optionsStatic.length;
    const noneSelected = selectedOptions.length === 0;

    return (
        <>
            <EuiFlexGroup gutterSize="s" responsive={false}>
                <EuiFlexItem>
                    <EuiText size="m">
                        <h5>{label}</h5>
                    </EuiText>
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                    <EuiButtonEmpty
                        size="xs"
                        onClick={onSelectAll}
                        isDisabled={allSelected || isLoading}
                    >
                        {t('selectAll')}
                    </EuiButtonEmpty>
                </EuiFlexItem>

                <EuiFlexItem grow={false}>
                    <EuiButtonEmpty
                        size="xs"
                        onClick={onRemoveAll}
                        isDisabled={noneSelected || isLoading}
                    >
                        {t('removeAll')}
                    </EuiButtonEmpty>
                </EuiFlexItem>
            </EuiFlexGroup>
            <EuiComboBox
                isLoading={isLoading}
                fullWidth
                aria-label={t('filterByPrefix')}
                placeholder={isLoading ? t('loading') : t('selectPrefixes')}
                options={optionsStatic}
                selectedOptions={selectedOptions}
                onChange={onChange}
                data-test-subj="demoComboBox"
                isClearable={false}
            />
        </>
    );
};
