import React, { useContext, useEffect, useRef } from 'react';
import { useWatch } from 'react-hook-form';

import { useTranslations } from 'next-intl';
import {
    PydanticFormElementProps,
    PydanticFormField,
    useGetForm,
} from 'pydantic-forms';

import {
    BetaPageFieldsContext,
    UseWfoBetaArrayFieldOptions,
    WfoArrayField,
    createWfoBetaArrayField,
    useIsBetaLayout,
} from '@orchestrator-ui/orchestrator-ui-components';

const CUSTOMER_FORMAT = 'customerId';
const CONTACT_NAME_FORMAT = 'contactPersonName';

export const isContactListField = (field: PydanticFormField) =>
    Object.values(field.arrayItem?.properties ?? {}).some(
        (property) => property.format === CONTACT_NAME_FORMAT,
    );

const useContactListOptions: UseWfoBetaArrayFieldOptions = (
    pydanticFormField,
) => {
    const t = useTranslations('pydanticForms.contactPersonList');
    const { control, setValue } = useGetForm();
    const pageFields = useContext(BetaPageFieldsContext);

    const contactNameFieldKey = Object.entries(
        pydanticFormField.arrayItem?.properties ?? {},
    ).find(([, property]) => property.format === CONTACT_NAME_FORMAT)?.[0];

    // Contacts are loaded per customer: lock the list until the customer field on this page has a value
    const customerFieldKey = Object.entries(pageFields).find(
        ([, field]) => field.format === CUSTOMER_FORMAT,
    )?.[0];
    const customerId = useWatch({
        control,
        name: customerFieldKey ?? pydanticFormField.id,
        disabled: !customerFieldKey,
    });

    // Contacts belong to one customer: a new customer makes the picked contacts invalid, so clear them
    const previousCustomerId = useRef(customerId);
    useEffect(() => {
        if (previousCustomerId.current !== customerId) {
            previousCustomerId.current = customerId;
            setValue(pydanticFormField.id, []);
        }
    }, [customerId, pydanticFormField.id, setValue]);

    return {
        getItemLabel: (number) => t('contactPersonNumber', { number }),
        addButtonLabel: t('addContactPerson'),
        leadingFieldKey: contactNameFieldKey,
        lockedReason:
            customerFieldKey && !customerId
                ? t('selectCustomerFirst')
                : undefined,
    };
};

const SurfBetaContactListField = createWfoBetaArrayField(useContactListOptions);

// The beta list only exists in the new layout; the current layout keeps the standard list
export const SurfContactListField = (props: PydanticFormElementProps) =>
    useIsBetaLayout() ? (
        <SurfBetaContactListField {...props} />
    ) : (
        <WfoArrayField {...props} />
    );
