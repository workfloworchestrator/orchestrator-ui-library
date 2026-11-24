import {
    PydanticFormField,
    PydanticFormFieldFormat,
    PydanticFormFieldType,
} from 'pydantic-forms';

import { WfoMultiCheckboxField } from '@orchestrator-ui/orchestrator-ui-components';

import { surfPydanticFormComponentMatcherExtender } from './surfPydanticFormComponentMatcher';

const dropdownMatcher = surfPydanticFormComponentMatcherExtender([]).find(
    ({ id }) => id === 'dropdownField',
);

describe('dropdown field matcher', () => {
    it('matches inline string choices with a backend default', () => {
        const field = {
            type: PydanticFormFieldType.STRING,
            schema: { enum: ['42'], default: '42' },
        } as PydanticFormField;

        const matches = dropdownMatcher?.matcher(field);

        expect(matches).toBe(true);
    });

    it('matches existing nullable string choices', () => {
        const field = {
            type: PydanticFormFieldType.STRING,
            schema: { anyOf: [{ enum: ['one', 'two'] }, { type: 'null' }] },
        } as PydanticFormField;

        const matches = dropdownMatcher?.matcher(field);

        expect(matches).toBe(true);
    });

    it('leaves free text fields to their existing matcher', () => {
        const field = {
            type: PydanticFormFieldType.STRING,
            schema: {},
        } as PydanticFormField;

        const matches = dropdownMatcher?.matcher(field);

        expect(matches).toBe(false);
    });
});

const labelListMatcher = surfPydanticFormComponentMatcherExtender([]).find(
    ({ id }) => id === 'labelList',
);

describe('label list matcher', () => {
    it('matches arrays of labels', () => {
        const field = {
            type: PydanticFormFieldType.ARRAY,
            arrayItem: { format: PydanticFormFieldFormat.LABEL },
        } as PydanticFormField;

        const matches = labelListMatcher?.matcher(field);

        expect(matches).toBe(true);
    });

    it('leaves arrays of other fields to the array matcher', () => {
        const field = {
            type: PydanticFormFieldType.ARRAY,
            arrayItem: { format: PydanticFormFieldFormat.DEFAULT },
        } as PydanticFormField;

        const matches = labelListMatcher?.matcher(field);

        expect(matches).toBe(false);
    });
});

describe('surfPydanticFormComponentMatcherExtender', () => {
    it('renders a multiCheckbox array as checkboxes, also beyond five options', () => {
        const options = Array.from({ length: 6 }, (_, i) => ({
            value: `id-${i}`,
            label: `port ${i}`,
        }));
        const field = {
            id: 'link_members',
            type: PydanticFormFieldType.ARRAY,
            format: 'multiCheckbox',
            arrayItem: { options },
        } as unknown as PydanticFormField;

        const match = surfPydanticFormComponentMatcherExtender([]).find(
            ({ matcher }) => matcher(field),
        );

        expect(match?.ElementMatch.Element).toBe(WfoMultiCheckboxField);
    });
});
