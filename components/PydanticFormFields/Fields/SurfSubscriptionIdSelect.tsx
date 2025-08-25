import React from 'react';

import type { PydanticFormControlledElement } from 'pydantic-forms';
import { getFormFieldValue, usePydanticFormContext } from 'pydantic-forms';
import { useTranslations } from 'use-intl';

import type { Option } from '@orchestrator-ui/orchestrator-ui-components';
import { WfoReactSelect } from '@orchestrator-ui/orchestrator-ui-components';

import { useGetSurfSubscriptionDropdownOptionsQuery } from '@/rtk';

import { getUniformsProps } from './helper';

type SurfSubscriptionDropdownOptionsFilterParams = {
    product_tags?: string[];
    product_ids?: string[];
    statuses?: string[];
    exclude_subscription_ids?: string[];
    customer_ids?: string[];
    port_modes?: string[];
    bandwidth?: number;
};

interface SubscriptionIdProps {
    visiblePortMode?: string;
    tags?: string[]; // There is an assumption that using tags means you want port subscriptions
    statuses?: string[];
    bandwidth?: number;
    bandwidthKey?: string;
    productIds?: string[];
    excludedSubscriptionIds?: string[];
    customerId?: string;
    customerKey?: string;
}

const toPortModes = (visiblePortMode: string): string[] => {
    if (visiblePortMode === 'all') {
        return [];
    }

    if (visiblePortMode === 'normal') {
        return ['tagged', 'untagged'];
    }

    return [visiblePortMode];
};

export const SurfSubscriptionIdSelect: PydanticFormControlledElement = ({
    pydanticFormField,
    disabled,
    value,
    onChange,
}) => {
    const t = useTranslations();
    const { reactHookForm } = usePydanticFormContext();
    const formValues = reactHookForm.getValues();

    const {
        statuses,
        tags,
        visiblePortMode = 'all',
        bandwidth,
        bandwidthKey,
        productIds = [],
        excludedSubscriptionIds = [],
        customerId,
        customerKey,
    } = getUniformsProps<SubscriptionIdProps>(pydanticFormField);

    const getFilteredOptions = (options: Option[]): Option[] => {
        // If we the field we are rendering is an arrayItem we filter out the options that are already selected
        // in other arrayItems of the same field.
        const currentSelectedIds = getFormFieldValue(
            formValues,
            pydanticFormField,
        );
        return options.filter((option) => {
            if (option.value === value) return true;
            if (currentSelectedIds) {
                return !currentSelectedIds.includes(option.value);
            }
            return true;
        });
    };

    const suppliedBandWith = bandwidthKey
        ? getFormFieldValue(formValues, pydanticFormField, bandwidthKey) ||
          undefined
        : bandwidth || undefined;

    const suppliedCustomerId = customerKey
        ? getFormFieldValue(formValues, pydanticFormField, customerKey) ||
          undefined
        : customerId || undefined;

    const subscriptionFilterParams: SurfSubscriptionDropdownOptionsFilterParams =
        {
            product_tags: tags,
            statuses,
            product_ids: productIds,
            exclude_subscription_ids: excludedSubscriptionIds,
            port_modes: toPortModes(visiblePortMode),
            bandwidth: suppliedBandWith,
        };

    if (suppliedCustomerId) {
        subscriptionFilterParams.customer_ids = [suppliedCustomerId];
    }

    const {
        data: unfilteredOptions,
        isFetching,
        isError,
        refetch,
    } = useGetSurfSubscriptionDropdownOptionsQuery({
        params: subscriptionFilterParams,
    });

    const options = getFilteredOptions(unfilteredOptions || []);
    const isDisabled = disabled || isFetching;

    return (
        <WfoReactSelect
            isLoading={isFetching}
            options={options}
            placeholder={
                isFetching
                    ? t('widgets.subscription.loading')
                    : t('widgets.subscription.placeholder')
            }
            onChange={onChange}
            id={pydanticFormField.id}
            disabled={isDisabled}
            value={value}
            hasError={isError}
            refetch={() => {
                refetch();
            }}
        />
    );
};
