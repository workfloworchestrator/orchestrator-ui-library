import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import {
    PydanticFormControlledElementProps,
    getFormFieldIdWithPath,
    useGetForm,
} from 'pydantic-forms';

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

    const { data, isLoading } = useContactPersonsQuery(
        { customerIdValue: customerId },
        { skip: !customerId },
    );

    const comboBoxOptions: EuiComboBoxOptionOption<string>[] =
        data?.map((contact) => ({
            key: contact.email,
            label: contact.name,
            value: contact.name,
        })) ?? [];

    const setFormFieldValue = (field: string, value: string) => {
        reactHookForm.setValue(field, value, {
            shouldValidate: true,
            shouldDirty: true,
        });
    };

    // Sibling fields linked to this contact - email is the unique identifier
    // since multiple contacts can share the same name.
    const emailField = getFormFieldIdWithPath(pydanticFormField.id, 'email');
    const phoneField = getFormFieldIdWithPath(pydanticFormField.id, 'phone');
    const selectedEmail =
        reactHookForm.watch(emailField) ||
        reactHookForm.getValues(emailField) ||
        '';

    // Detect the selected option by email (unique) so no duplicate selections
    // Fall back to name match, then free-text value.
    const exactMatch = comboBoxOptions.find(
        (option) =>
            option.key === selectedEmail && option.label === contactPerson,
    );
    const contactPersonMatch = comboBoxOptions.find(
        (option) => option.label === contactPerson,
    );
    const fallbackContactPersonOption = contactPerson
        ? { label: contactPerson }
        : undefined;

    const selectedOption =
        exactMatch ?? contactPersonMatch ?? fallbackContactPersonOption;

    const setContactValues = (name: string, email: string, phone: string) => {
        setContactPerson(name);
        onChange(name);
        setFormFieldValue(emailField, email);
        setFormFieldValue(phoneField, phone);
    };

    const handleContactNameChange = (
        selectedOptions: EuiComboBoxOptionOption<string>[],
    ) => {
        const selected = selectedOptions[0];

        // Reset the name and the linked email/phone
        if (!selected) {
            setContactValues('', '', '');
            return;
        }

        // Match on the email key to pick the exact contact.
        const matchedContact = data?.find(
            (contact) => contact.email === selected.key,
        );

        // Push to the email and phone fields.
        setContactValues(
            selected.value ?? selected.label,
            matchedContact?.email ?? '',
            matchedContact?.phone ?? '',
        );
    };

    const handleCreateOption = (searchValue: string) => {
        const trimmed = searchValue.trim();
        if (!trimmed) return;
        setContactPerson(trimmed);
        onChange(trimmed);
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
                options={comboBoxOptions}
                selectedOptions={selectedOption ? [selectedOption] : []}
                onChange={handleContactNameChange}
                onCreateOption={handleCreateOption}
                customOptionText={`${t('add')} {searchValue} ${t(
                    'customOptionText',
                )}`}
                data-testid={`${pydanticFormField.id}-contact-person-select`}
                isClearable
                isLoading={isLoading}
            />
        </div>
    );
};
