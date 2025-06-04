import React from 'react';
import ReactSelect from 'react-select';

import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getSelectFieldStyles } from './styles';

interface Option<T> {
    value: T;
    label: string;
}

interface SelectProps<T = string> {
    options: Option<T>[];
    id: string;
    onChange: (value: T | undefined) => void;
    value: string;
    disabled?: boolean;
    isLoading?: boolean;
    placeholder?: string;
}

export const Select = <T,>({
    options,
    id,
    onChange,
    value,
    disabled = false,
    isLoading = false,
    placeholder = 'Select an option',
}: SelectProps<T>) => {
    const selectedValue = options.find(
        (option: Option<T>) => option.value === value,
    );

    // React select allows callbacks to supply style for innercomponents: https://react-select.com/styles#inner-components
    const { reactSelectInnerComponentStyles } =
        useWithOrchestratorTheme(getSelectFieldStyles);

    return (
        <ReactSelect<Option<T>, false>
            id={id}
            inputId={`${id}.search`}
            onChange={(option) => {
                onChange(option?.value);
            }}
            isLoading={isLoading}
            styles={reactSelectInnerComponentStyles}
            options={options}
            value={selectedValue}
            isSearchable={true}
            isClearable={true}
            placeholder={placeholder}
            isDisabled={disabled}
        />
    );
};
