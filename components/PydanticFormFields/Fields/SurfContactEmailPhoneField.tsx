import React, { useEffect, useRef } from 'react';

import { PydanticFormControlledElementProps, useGetForm } from 'pydantic-forms';

import { EuiFieldText } from '@elastic/eui';

import { CUSTOMER_ID_FIELD } from '@/components/PydanticFormFields/Fields/helper';
import { useGetSurfContactFieldStyles } from '@/components/PydanticFormFields/Fields/styles';
import {
    ContactPerson,
    useContactPersonsQuery,
} from '@/rtk/endpoints/formFields';

export const SurfContactEmailPhoneField = ({
    pydanticFormField,
    onChange,
    value,
}: PydanticFormControlledElementProps) => {
    const { watch, getValues } = useGetForm();
    const customerId =
        watch(CUSTOMER_ID_FIELD) || getValues(CUSTOMER_ID_FIELD) || '';
    const index = Number(pydanticFormField.id.split('.')[1]);
    const contactPersonsField = `contact_persons.${index}.name`;
    const contactName =
        getValues(contactPersonsField) || watch(contactPersonsField) || '';
    const prevContactNameRef = useRef(contactName);
    const { surfContactFieldStyles } = useGetSurfContactFieldStyles();

    const contactFieldType: keyof ContactPerson =
        (pydanticFormField.format as string) === 'email' ? 'email' : 'phone';

    const { data } = useContactPersonsQuery(
        { customerIdValue: customerId },
        { skip: !customerId },
    );

    useEffect(() => {
        if (!data || !contactName) return;

        if (prevContactNameRef.current !== contactName) {
            const matchedContact = data.find(
                (contact) => contact.name === contactName,
            );
            if (matchedContact) {
                const contactFieldValue = contactFieldType
                    ? matchedContact[contactFieldType]
                    : '';
                onChange(contactFieldValue ?? '');
            }
            prevContactNameRef.current = contactName;
        }
    }, [contactFieldType, contactName, data, onChange]);

    return (
        <div css={{ width: '100%' }}>
            <EuiFieldText
                css={surfContactFieldStyles}
                fullWidth
                value={value}
                onChange={onChange}
                data-testid={`${pydanticFormField.id}-${contactFieldType}}`}
            />
        </div>
    );
};
