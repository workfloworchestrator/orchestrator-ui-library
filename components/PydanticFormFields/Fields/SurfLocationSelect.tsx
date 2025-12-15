import React from 'react';

import { useTranslations } from 'next-intl';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import { WfoReactSelect } from '@orchestrator-ui/orchestrator-ui-components';

import { useLocationCodesQuery } from '@/rtk/endpoints/formFields';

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
        <WfoReactSelect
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
