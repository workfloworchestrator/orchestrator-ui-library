import React, { useEffect, useRef } from 'react';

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
    const hasAppliedQueryValue = useRef(false);

    // This allows an initial value being passed in through the url params.
    // It is applied once and only when the form has no value for this field yet.
    useEffect(() => {
        if (hasAppliedQueryValue.current || !router.isReady) {
            return;
        }
        hasAppliedQueryValue.current = true;

        const queryValue = router.query[id];
        const queryOption =
            typeof queryValue === 'string'
                ? options?.find((option) => String(option.value) === queryValue)
                : undefined;

        if (!value && queryOption) {
            onChange(queryOption.value);
        }
    }, [id, onChange, options, router.isReady, router.query, value]);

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
