import React, { useEffect, useRef, useState } from 'react';

import { useRouter } from 'next/router';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import { EuiFieldText } from '@elastic/eui';
import {
    getFormFieldsBaseStyle,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

export const SurfIpPrefixField: PydanticFormControlledElement = ({
    onChange,
    value,
    disabled,
    pydanticFormField,
}) => {
    const { formFieldBaseStyle } = useWithOrchestratorTheme(
        getFormFieldsBaseStyle,
    );
    const router = useRouter();
    const { prefix, prefixlen } = router.query;
    const initialValue =
        prefix && prefixlen && !value ? `${prefix}/${prefixlen}` : value;

    const [prefixValue, setPrefixValue] = useState<string>(initialValue ?? '');

    const previousValueRef = useRef<string>(prefixValue);

    useEffect(() => {
        if (prefixValue !== previousValueRef.current) {
            previousValueRef.current = prefixValue;
            onChange(prefixValue);
        }
    }, [onChange, prefixValue]);

    return (
        <EuiFieldText
            data-testid={pydanticFormField.id}
            css={formFieldBaseStyle}
            disabled={disabled}
            onChange={(e) => {
                setPrefixValue(e.target.value);
            }}
            value={prefixValue ?? ''}
            fullWidth
        />
    );
};
