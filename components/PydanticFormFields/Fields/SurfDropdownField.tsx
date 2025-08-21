import React from 'react';

import { PydanticFormControlledElement } from 'pydantic-forms';
import { useTranslations } from 'use-intl';

import { WfoReactSelect } from '@orchestrator-ui/orchestrator-ui-components';

export const SurfDropdownField: PydanticFormControlledElement = ({
    pydanticFormField,
    onChange,
    value,
    disabled,
}) => {
    const t = useTranslations('pydanticForms.dropdownField');
    const { options, id } = pydanticFormField;
    const placeholder = options ? t('searchPlaceholder') : t('noOptionsText');

    return (
        <WfoReactSelect
            options={options || []}
            placeholder={placeholder}
            onChange={onChange}
            id={id}
            disabled={disabled}
            value={value}
        />
    );
};
