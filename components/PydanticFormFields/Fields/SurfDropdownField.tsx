import React, { useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { PydanticFormControlledElement } from 'pydantic-forms';

import { WfoReactSelect } from '@orchestrator-ui/orchestrator-ui-components';

export const SurfDropdownField: PydanticFormControlledElement = ({
    pydanticFormField,
    onChange,
    value,
    disabled,
}) => {
    const t = useTranslations('pydanticForms.dropdownField');
    const router = useRouter();
    const { options, id } = pydanticFormField;
    const placeholder = options ? t('searchPlaceholder') : t('noOptionsText');

    // This allows an initial values being passed in through the url params
    const queryValue = router.query[id];
    const queryOption =
        typeof queryValue === 'string'
            ? options?.find((option) => String(option.value) === queryValue)
            : undefined;

    const [selectedValue, setSelectedValue] = useState(
        value || queryOption?.value,
    );

    useEffect(() => {
        onChange(selectedValue);
    }, [onChange, selectedValue]);

    return (
        <WfoReactSelect
            options={options || []}
            placeholder={placeholder}
            onChange={setSelectedValue}
            id={id}
            disabled={disabled}
            value={selectedValue}
        />
    );
};
