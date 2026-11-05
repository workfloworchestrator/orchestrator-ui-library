import React from 'react';

import { useTranslations } from 'next-intl';
import { PydanticFormControlledElement, useGetForm } from 'pydantic-forms';

import {
    WfoReactSelect,
    useGetCustomersQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

export const SurfCustomerSelect: PydanticFormControlledElement = ({
    pydanticFormField,
    onChange,
    value,
    disabled,
}) => {
    const t = useTranslations();
    const reactHookForm = useGetForm();
    const initialCustomerId = reactHookForm.getValues('customer_id');

    const { data: customerOptions, isLoading } = useGetCustomersQuery();

    const options = customerOptions
        ? customerOptions.map((customer) => ({
              label: customer.shortcode
                  ? `${customer.shortcode} - ${customer.fullname}`
                  : customer.fullname,
              value: customer.customerId,
          }))
        : initialCustomerId
          ? [{ label: 'Loading', value: initialCustomerId }]
          : [];

    return (
        <WfoReactSelect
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
