import React from 'react';

import { PydanticFormControlledElementProps } from 'pydantic-forms';
import { filterDOMProps } from 'uniforms';

import { EuiFieldText, EuiFormRow, EuiText } from '@elastic/eui';
import {
    TextFieldProps,
    getCommonFormFieldStyles,
    getFormFieldsBaseStyle,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

function Text({
    autoComplete,
    disabled,
    id,
    label,
    description,
    name,
    onChange,
    placeholder,
    readOnly,
    type,
    value,
    error,
    showInlineError,
    errorMessage,
    ...props
}: TextFieldProps) {
    const { formRowStyle } = useWithOrchestratorTheme(getCommonFormFieldStyles);
    const { formFieldBaseStyle } = useWithOrchestratorTheme(
        getFormFieldsBaseStyle,
    );

    return (
        <section {...filterDOMProps(props)}>
            <EuiFormRow
                css={formRowStyle}
                label={label}
                labelAppend={<EuiText size="m">{description}</EuiText>}
                error={showInlineError ? errorMessage : false}
                isInvalid={error}
                id={id}
                fullWidth
            >
                <EuiFieldText
                    css={formFieldBaseStyle}
                    autoComplete={autoComplete}
                    disabled={disabled}
                    name={name}
                    isInvalid={error}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder}
                    readOnly={readOnly}
                    type={type}
                    value={value ?? ''}
                    fullWidth
                />
            </EuiFormRow>
        </section>
    );
}

Text.defaultProps = { type: 'text' };

export const WfoTextField = ({
    value,
    onChange,
    disabled,
    name,
}: PydanticFormControlledElementProps) => {
    return (
        <Text
            name={name}
            value={value}
            onChange={onChange}
            disabled={disabled ?? false}
            placeholder={''}
            readOnly={disabled ?? false}
            id={''}
            label={undefined}
            changed={false}
            field={undefined}
            fieldType={undefined}
            fields={[]}
            showInlineError={true}
        />
    );
};
