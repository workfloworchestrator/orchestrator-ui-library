import React, { useState } from 'react';

import { EuiComboBox, EuiSpacer, EuiText } from '@elastic/eui';

interface LirPrefixFilter {
    name: string;
    count: number;
    selected: boolean;
}
type FilterCallback = (filters: LirPrefixFilter[]) => void;

interface IProps {
    items: LirPrefixFilter[];
    filterBy: FilterCallback;
    label?: string;
}

export const SurfLirPrefixFilter = ({ items, filterBy, label }: IProps) => {
    const transformFilterToComboOption = (filter: LirPrefixFilter) => ({
        label: filter.name,
        name: filter.name,
    });
    const selectedFilterNames = items
        .filter((f) => f.selected)
        .map((f) => f.name);
    const optionsStatic = items.map(transformFilterToComboOption);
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
        <React.Fragment>
            {optionsStatic.length && (
                <>
                    <EuiText>
                        <h5>{label}</h5>
                    </EuiText>
                    <EuiSpacer size="s" />
                    <EuiComboBox
                        fullWidth={true}
                        aria-label="Filter by prefix"
                        placeholder="Select prefixes"
                        options={optionsStatic}
                        selectedOptions={selectedOptions}
                        onChange={onChange}
                        isClearable={true}
                        data-test-subj="demoComboBox"
                    />
                </>
            )}
        </React.Fragment>
    );
};
