import React from 'react';

import { useTranslations } from 'next-intl';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import { useLocationCodesQuery } from '@orchestrator-ui/orchestrator-ui-components';

import { Select } from './Select';

export const SurfLocationSelect: PydanticFormControlledElement = ({
    pydanticFormField,
    onChange,
    value,
    disabled,
}) => {
    const t = useTranslations('widgets.locationCode');

    const { data, isLoading } = useLocationCodesQuery();

    const options = data
        ? data.map((location) => ({
              label: location,
              text: location,
              value: location,
          }))
        : [];

    return (
        <Select
            data-testid={pydanticFormField.id}
            isLoading={isLoading}
            options={options}
            placeholder={t('placeholder')}
            onChange={onChange}
            id={pydanticFormField.id}
            disabled={disabled}
            value={value}
        />
    );
};
