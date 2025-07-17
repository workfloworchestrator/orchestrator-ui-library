import React from 'react';

import { useTranslations } from 'next-intl';
import {
    RenderFields,
    getFormFieldValue,
    getPydanticFormComponents,
    usePydanticFormContext,
} from 'pydantic-forms';
import type { PydanticFormElement } from 'pydantic-forms';

import { EuiDescribedFormGroup } from '@elastic/eui';

export const SurfOptGroup: PydanticFormElement = ({ pydanticFormField }) => {
    const t = useTranslations('pydanticForms.backendTranslations');
    const { config, rhf } = usePydanticFormContext();
    const optGroupId = pydanticFormField.id;
    const formValues = rhf.getValues();
    const currentOptGroup = getFormFieldValue(formValues, pydanticFormField);
    const components = getPydanticFormComponents(
        pydanticFormField.properties || {},
        config?.componentMatcherExtender,
    );

    const visibleComponents = components.filter((component) => {
        return (
            component.pydanticFormField.id === `${optGroupId}.enabled` ||
            currentOptGroup?.enabled === true
        );
    });

    return (
        <EuiDescribedFormGroup
            title={<span>{t(`${pydanticFormField.id}.title`)}</span>}
            description={t(`${pydanticFormField.id}.description`)}
            data-testid={pydanticFormField.id}
        >
            <RenderFields pydanticFormComponents={visibleComponents} />
        </EuiDescribedFormGroup>
    );
};
