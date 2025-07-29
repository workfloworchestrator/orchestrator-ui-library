import React from 'react';

import {
    PydanticFormControlledElementProps,
    getFormFieldValue,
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

type SchemaWithCustomerId = {
    customerId: string;
};

export const SurfContactPersonField = ({
    pydanticFormField,
    onChange,
    value,
}: PydanticFormControlledElementProps) => {
    const t = useTranslations('pydanticForms.contactPersonField');
    const { pydanticFormSchema, rhf } = usePydanticFormContext();
    const formValues = rhf.getValues();

    const schema = pydanticFormSchema?.properties.contact_persons.schema; //TODO
    const { customerId: customerIdFromSchema } =
        schema as unknown as SchemaWithCustomerId; //TODO

    const customerIdFromValues = getFormFieldValue(
        formValues,
        pydanticFormField,
        'customer_id',
    );

    const customerId =
        customerIdFromValues || customerIdFromSchema || undefined;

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

    const { name = '', email = '', phone = '' } = value || {};

    const selectedOption: EuiComboBoxOptionOption<ContactPerson> | undefined =
        options.find((opt) => opt.label === name) ??
        (name ? { label: name } : undefined);

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange({ name, email, phone: e.target.value });
    };

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange({ name, email: e.target.value, phone });
    };

    const handleContactNameChange = (
        selectedOptions: EuiComboBoxOptionOption<ContactPerson>[],
    ) => {
        const selected = selectedOptions[0];

        if (selected?.value) {
            const person = selected.value;
            onChange({
                name: person.name,
                email: person.email,
                phone: person.phone,
            });
        } else if (selected) {
            onChange({ name: selected.label, email: '', phone: '' });
        } else {
            onChange({ name: '', email: '', phone: '' });
        }
    };

    const handleCreateOption = (searchValue: string) => {
        const trimmed = searchValue.trim();
        if (!trimmed) return;
        onChange({ name: trimmed, email: email, phone: phone });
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
                    value={email}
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
                    value={phone}
                    onChange={handlePhoneChange}
                    data-testid={`${pydanticFormField.id}-phone`}
                />
            </div>
        </EuiFlexGroup>
    );
};
