import React from 'react';

import { PydanticFormControlledElementProps } from 'pydantic-forms';

import { EuiFieldText } from '@elastic/eui';

import { useGetSurfContactFieldStyles } from '@/components/PydanticFormFields/Fields/styles';
import { ContactPerson } from '@/rtk/endpoints/formFields';

export const SurfContactEmailPhoneField = ({
    pydanticFormField,
    onChange,
    value,
}: PydanticFormControlledElementProps) => {
    const { surfContactFieldStyles } = useGetSurfContactFieldStyles();

    // The email/phone value is driven by the linked contact name field
    // (SurfContactNameField), which writes the exact contact's email/phone
    // keyed on email. This field just displays/edits that value.
    const contactFieldType: keyof ContactPerson =
        (pydanticFormField.format as string) === 'email' ? 'email' : 'phone';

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
