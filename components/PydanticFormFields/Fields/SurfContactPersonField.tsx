import React, { useState } from 'react';

import {
    PydanticFormControlledElementProps,
    usePydanticFormContext,
} from 'pydantic-forms';
import { useTranslations } from 'use-intl';

import {
    EuiComboBox,
    EuiComboBoxOptionOption,
    EuiFieldText,
    EuiFlexGroup,
    EuiText,
} from '@elastic/eui';
import {
    ContactPerson,
    useContactPersonsQuery,
} from '@orchestrator-ui/orchestrator-ui-components';
import { getWfoObjectFieldStyles } from '@orchestrator-ui/orchestrator-ui-components';

export const SurfContactPersonField = ({
    pydanticFormField,
    onChange,
    value,
}: PydanticFormControlledElementProps) => {
    const [contactPerson, setContactPerson] = useState<ContactPerson>({
        name: '',
        email: '',
        phone: '',
        ...value,
    });
    const t = useTranslations('pydanticForms.contactPersonField');
    const { reactHookForm } = usePydanticFormContext();
    const customerId = reactHookForm.watch('customer_id') || '';

    const handleChange = (contactInfo: Partial<ContactPerson>) => {
        setContactPerson((previousPerson) => {
            const newPerson = { ...previousPerson, ...contactInfo };
            onChange(newPerson);
            return newPerson;
        });
    };

    const { data } = useContactPersonsQuery(
        { customerIdValue: customerId },
        { skip: !customerId },
    );

    const options: EuiComboBoxOptionOption<ContactPerson>[] =
        data?.map((contact) => ({
            label: contact.name,
            value: {
                name: contact.name,
                email: contact.email,
                phone: contact?.phone ?? '',
            },
        })) ?? [];

    const selectedOption: EuiComboBoxOptionOption<ContactPerson> | undefined =
        options.find((opt) => opt.label === contactPerson.name) ??
        (contactPerson.name ? { label: contactPerson.name } : undefined);

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleChange({ phone: e.target.value });
    };

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleChange({ email: e.target.value });
    };

    const handleContactNameChange = (
        selectedOptions: EuiComboBoxOptionOption<ContactPerson>[],
    ) => {
        const selected = selectedOptions[0];

        if (selected?.value) {
            handleChange(selected.value);
        } else if (selected) {
            onChange({ name: selected.label, email: '', phone: '' });
        } else {
            onChange({ name: '', email: '', phone: '' });
        }
    };

    const handleCreateOption = (searchValue: string) => {
        const trimmed = searchValue.trim();
        if (!trimmed) return;
        handleChange({
            name: trimmed,
        });
    };

    const contactPersonFields = Object.values(
        pydanticFormField?.properties ?? {},
    );

    const { wfoObjectFieldStyles } = getWfoObjectFieldStyles();
    return (
        <EuiFlexGroup
            data-testid={pydanticFormField.id}
            className="object-group"
            css={wfoObjectFieldStyles}
        >
            <div className="select-contact" css={{ width: '100%' }}>
                <EuiText size="xs">
                    <b>{contactPersonFields[0].schema.title}</b>
                </EuiText>
                <EuiComboBox
                    fullWidth
                    placeholder={t('selectPlaceholder')}
                    singleSelection={{ asPlainText: true }}
                    options={options}
                    selectedOptions={selectedOption ? [selectedOption] : []}
                    onChange={handleContactNameChange}
                    onCreateOption={handleCreateOption}
                    customOptionText={`${t('add')} {searchValue} ${t('customOptionText')}`}
                    data-testid={`${pydanticFormField.id}-contact-person-select`}
                    isClearable
                />
            </div>
            <div css={{ width: '100%' }}>
                <EuiText size="xs">
                    <b>{contactPersonFields[1].schema.title}</b>
                </EuiText>
                <EuiFieldText
                    fullWidth
                    value={contactPerson.email}
                    onChange={handleEmailChange}
                    data-testid={`${pydanticFormField.id}-email`}
                />
            </div>
            <div css={{ width: '100%' }}>
                <EuiText size="xs">
                    <b>{contactPersonFields[2].schema.title}</b>
                </EuiText>
                <EuiFieldText
                    fullWidth
                    value={contactPerson.phone}
                    onChange={handlePhoneChange}
                    data-testid={`${pydanticFormField.id}-phone`}
                />
            </div>
        </EuiFlexGroup>
    );
};
