import React from 'react';

import { useTranslations } from 'next-intl';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import { useGetCustomersQuery } from '@orchestrator-ui/orchestrator-ui-components';

import { Select } from './Select';

export const SurfCustomerSelect: PydanticFormControlledElement = ({
    pydanticFormField,
    onChange,
    value,
    disabled,
}) => {
    const t = useTranslations();
    const { data: customerOptions, isLoading } = useGetCustomersQuery();

    const options = customerOptions
        ? customerOptions.map((customer) => ({
              label: customer.fullname,
              value: customer.customerId,
          }))
        : [];

    return (
        <Select
            data-testid={pydanticFormField.id}
            isLoading={isLoading}
            options={options}
            placeholder={
                isLoading
                    ? t('widgets.customer.loading')
                    : t('widgets.customer.placeholder')
            }
            onChange={onChange}
            id={pydanticFormField.id}
            disabled={disabled}
            value={value}
        />
    );
};
