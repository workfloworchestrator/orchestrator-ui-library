import React from 'react';

import { useTranslations } from 'next-intl';
import {
    RenderFields,
    getPydanticFormComponents,
    useGetConfig,
    useGetForm,
} from 'pydantic-forms';
import type { PydanticFormElement } from 'pydantic-forms';

import { EuiDescribedFormGroup } from '@elastic/eui';

export const SurfOptGroup: PydanticFormElement = ({ pydanticFormField }) => {
    const t = useTranslations('pydanticForms.backendTranslations');
    const reactHookForm = useGetForm();
    const config = useGetConfig();

    const currentOptGroup = reactHookForm.watch(pydanticFormField.id);

    const components = getPydanticFormComponents(
        pydanticFormField.properties || {},
        config?.componentMatcherExtender,
    );

    const visibleComponents = components.filter((component) => {
        return (
            component.pydanticFormField.id === `enabled` ||
            currentOptGroup?.enabled === true
        );
    });

    return (
        <EuiDescribedFormGroup
            title={<span>{t(`${pydanticFormField.id}.title`)}</span>}
            description={t(`${pydanticFormField.id}.description`)}
            data-testid={pydanticFormField.id}
        >
            <RenderFields
                pydanticFormComponents={visibleComponents}
                idPrefix={pydanticFormField.id}
            />
        </EuiDescribedFormGroup>
    );
};
