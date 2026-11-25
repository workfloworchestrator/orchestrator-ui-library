import React from 'react';

import { useTranslations } from 'next-intl';
import {
    RenderFields,
    getPydanticFormComponents,
    useGetConfig,
    useGetForm,
} from 'pydantic-forms';
import type { PydanticFormElement } from 'pydantic-forms';

export const SurfOptGroup: PydanticFormElement = ({ pydanticFormField }) => {
    const t = useTranslations('pydanticForms.backendTranslations');
    const reactHookForm = useGetForm();
    const config = useGetConfig();

    const currentOptGroup = reactHookForm.watch(pydanticFormField.id);

    const components = getPydanticFormComponents(
        pydanticFormField.properties || {},
        config?.componentMatcher,
    );

    const visibleComponents = components.filter((component) => {
        return (
            component.pydanticFormField.id === `enabled` ||
            currentOptGroup?.enabled === true
        );
    });

    // Same Row as the other fields (library or new layout), so label and description look identical
    const Row = config.rowRenderer;
    if (!Row) return null;

    return (
        <Row
            title={t(`${pydanticFormField.id}.title`)}
            description={t(`${pydanticFormField.id}.description`)}
            data-testid={pydanticFormField.id}
        >
            <RenderFields
                pydanticFormComponents={visibleComponents}
                idPrefix={pydanticFormField.id}
            />
        </Row>
    );
};
