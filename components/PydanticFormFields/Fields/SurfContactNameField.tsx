import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import { PydanticFormControlledElementProps, useGetForm } from 'pydantic-forms';

import { EuiComboBox, EuiComboBoxOptionOption } from '@elastic/eui';

import { useGetSurfContactFieldStyles } from '@/components/PydanticFormFields/Fields/styles';
import { useContactPersonsQuery } from '@/rtk/endpoints/formFields';

export const SurfContactNameField = ({
    pydanticFormField,
    onChange,
    value,
}: PydanticFormControlledElementProps) => {
    const [contactPerson, setContactPerson] = useState<string>(value);
    const t = useTranslations('pydanticForms.contactPersonField');
    const reactHookForm = useGetForm();
    const initialCustomerId = reactHookForm.getValues('customer_id');
    const watchedCustomerId = reactHookForm.watch('customer_id');
    const customerId = watchedCustomerId || initialCustomerId || '';
    const { surfContactFieldStyles } = useGetSurfContactFieldStyles();

    const handleChange = (contactInfo: Partial<string>) => {
        setContactPerson(() => {
            onChange(contactInfo);
            return contactInfo;
        });
    };

    const { data } = useContactPersonsQuery(
        { customerIdValue: customerId },
        { skip: !customerId },
    );

    const options: EuiComboBoxOptionOption<string>[] =
        data?.map((contact) => ({
            label: contact.name,
            value: contact.name,
        })) ?? [];

    const selectedOption: EuiComboBoxOptionOption<string> | undefined =
        options.find((opt) => opt.label === contactPerson) ??
        (contactPerson ? { label: contactPerson } : undefined);

    const handleContactNameChange = (
        selectedOptions: EuiComboBoxOptionOption<string>[],
    ) => {
        const selected = selectedOptions[0];

        if (selected?.value) {
            handleChange(selected.value);
        } else if (selected) {
            onChange(selected.label);
        } else {
            onChange('');
        }
    };

    const handleCreateOption = (searchValue: string) => {
        const trimmed = searchValue.trim();
        if (!trimmed) return;
        handleChange(trimmed);
    };

    return (
        <div
            className="select-contact"
            css={{ width: '100%', backgroundColor: 'transparent' }}
        >
            <EuiComboBox
                css={surfContactFieldStyles}
                fullWidth
                placeholder={t('selectPlaceholder')}
                singleSelection={{ asPlainText: true }}
                options={options}
                selectedOptions={selectedOption ? [selectedOption] : []}
                onChange={handleContactNameChange}
                onCreateOption={handleCreateOption}
                customOptionText={`${t('add')} {searchValue} ${t(
                    'customOptionText',
                )}`}
                data-testid={`${pydanticFormField.id}-contact-person-select`}
                isClearable
            />
        </div>
    );
};
