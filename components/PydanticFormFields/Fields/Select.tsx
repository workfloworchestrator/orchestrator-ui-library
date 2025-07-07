import React from 'react';
import ReactSelect from 'react-select';

import { EuiButtonIcon } from '@elastic/eui';
import {
    WfoError,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import type { Option } from '@/types';

import { getSelectFieldStyles } from './styles';

interface SelectProps<ValueType> {
    options: Option<ValueType>[];
    id: string;
    onChange: (value: ValueType | undefined) => void;
    value: ValueType;
    disabled?: boolean;
    isLoading?: boolean;
    placeholder?: string;
    hasError?: boolean;
    refetch?: () => void;
}

export const Select = <ValueType,>({
    options,
    id,
    onChange,
    value,
    disabled = false,
    isLoading = false,
    placeholder = 'Select an option',
    hasError = false,
    refetch,
}: SelectProps<ValueType>) => {
    const selectedValue = options.find(
        (option: Option<ValueType>) => option.value === value,
    );

    // React select allows callbacks to supply style for innercomponents: https://react-select.com/styles#inner-components
    const {
        reactSelectInnerComponentStyles,
        containerStyle,
        refreshButtonStyle,
        reactSelectStyle,
    } = useWithOrchestratorTheme(getSelectFieldStyles);

    if (hasError) {
        return <WfoError />;
    }

    return (
        <div css={containerStyle}>
            {refetch && (
                <EuiButtonIcon
                    className="reload-subscriptions-icon-button"
                    css={refreshButtonStyle}
                    aria-label={`refetch-${id}`}
                    id={`refresh-icon-${id}`}
                    iconType="refresh"
                    iconSize="l"
                    disabled={disabled}
                    onClick={() => {
                        refetch();
                    }}
                />
            )}
            <ReactSelect<Option<ValueType>, false>
                id={id}
                inputId={`${id}.search`}
                onChange={(option) => {
                    const selectedValue = option?.value;
                    onChange(selectedValue);
                }}
                css={reactSelectStyle}
                isLoading={isLoading}
                styles={reactSelectInnerComponentStyles}
                options={options}
                value={selectedValue}
                isSearchable={true}
                isClearable={false}
                placeholder={placeholder}
                isDisabled={disabled}
            />
        </div>
    );
};
