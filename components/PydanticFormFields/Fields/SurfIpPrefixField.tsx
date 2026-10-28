import React, { useEffect, useRef } from 'react';

import { useRouter } from 'next/router';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import { EuiFieldText } from '@elastic/eui';
import {
    getFormFieldsBaseStyle,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

const isNonEmptyString = (param: unknown): param is string =>
    typeof param === 'string' && param !== '';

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
    const hasUserEdited = useRef(false);

    // We need this useEffect to make sure its form knows about this data (since it comes from the
    // browser, and was not initially provided to/by the form).
    // This effect runs before the form's own mount effect, which resets the form to its initial values
    // and wipes the prefill. Retrying while the value is empty (until the user edits) restores it.
    //
    // TODO: Check if we can put the URL value in the form's default values (then we don't need this hook)
    useEffect(() => {
        if (hasUserEdited.current || !router.isReady || value) {
            return;
        }

        if (isNonEmptyString(prefix) && isNonEmptyString(prefixlen)) {
            onChange(`${prefix}/${prefixlen}`);
        }
    }, [onChange, prefix, prefixlen, router.isReady, value]);

    return (
        <EuiFieldText
            data-testid={pydanticFormField.id}
            css={formFieldBaseStyle}
            disabled={disabled}
            onChange={(e) => {
                hasUserEdited.current = true;
                onChange(e.target.value || undefined);
            }}
            value={value ?? ''}
            fullWidth
        />
    );
};
