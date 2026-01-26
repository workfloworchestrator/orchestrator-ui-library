import React from 'react';

import { useTranslations } from 'next-intl';
import { type PydanticFormControlledElement } from 'pydantic-forms';

import { EuiText } from '@elastic/eui';
import { WfoInteger } from '@orchestrator-ui/orchestrator-ui-components';

export const SurfAsPrependField: PydanticFormControlledElement = (props) => {
    const t = useTranslations('pydanticForms.asPrependField');
    return (
        <div data-testid={props.pydanticFormField.id}>
            <WfoInteger {...props} />
            <EuiText size={'xs'} color="subdued">
                {t('asPrependSubtext')}
            </EuiText>
        </div>
    );
};
