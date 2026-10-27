import React, { useEffect, useRef } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import { EuiButton, EuiSpacer } from '@elastic/eui';
import { WfoReactSelect } from '@orchestrator-ui/orchestrator-ui-components';

import { getUniformsProps } from './helper';

type DropdownUniforms = {
    allowReselect?: boolean;
};

const removeQueryParameter = (path: string, name: string): string => {
    const url = new URL(path, 'http://localhost');
    url.searchParams.delete(name);
    return url.pathname + url.search + url.hash;
};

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
    const { allowReselect } =
        getUniformsProps<DropdownUniforms>(pydanticFormField);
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
        <>
            <WfoReactSelect
                options={options || []}
                placeholder={
                    options ? t('searchPlaceholder') : t('noOptionsText')
                }
                onChange={(nextValue) => {
                    hasDecidedPrefill.current = true;
                    onChange(nextValue);
                }}
                id={id}
                disabled={disabled}
                value={value}
            />
            {allowReselect && routeValue !== undefined && (
                <>
                    <EuiSpacer size="s" />
                    <EuiButton
                        size="s"
                        iconType="refresh"
                        href={removeQueryParameter(router.asPath, id)}
                    >
                        {t('changeSelection')}
                    </EuiButton>
                </>
            )}
        </>
    );
};
