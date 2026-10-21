import React, { useEffect, useRef } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import { WfoReactSelect } from '@orchestrator-ui/orchestrator-ui-components';

const hasValue = (value: unknown) =>
    value !== undefined && value !== null && value !== '';

export const SurfDropdownField: PydanticFormControlledElement = ({
    pydanticFormField,
    onChange,
    value,
    disabled,
}) => {
    const t = useTranslations('pydanticForms.dropdownField');
    const router = useRouter();
    const { options, id } = pydanticFormField;
    const routeValue = router.query[id];
    const hasDecidedPrefill = useRef(false);

    useEffect(() => {
        if (hasDecidedPrefill.current || !router.isReady) {
            return;
        }
        if (hasValue(value) || disabled || typeof routeValue !== 'string') {
            hasDecidedPrefill.current = true;
            return;
        }
        if (!options) {
            return;
        }

        hasDecidedPrefill.current = true;
        const option = options.find(
            (candidate) => String(candidate.value) === routeValue,
        );
        if (option) {
            onChange(option.value);
        }
    }, [disabled, onChange, options, routeValue, router.isReady, value]);

    return (
        <WfoReactSelect
            options={options || []}
            placeholder={options ? t('searchPlaceholder') : t('noOptionsText')}
            onChange={(nextValue) => {
                hasDecidedPrefill.current = true;
                onChange(nextValue);
            }}
            id={id}
            disabled={disabled}
            value={value}
        />
    );
};
