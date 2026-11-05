import React from 'react';

import { NextIntlClientProvider } from 'next-intl';
import type { PydanticFormField } from 'pydantic-forms';

import { EuiProvider } from '@elastic/eui';
import { wfoThemeModifications } from '@orchestrator-ui/orchestrator-ui-components';
import { fireEvent, render, screen } from '@testing-library/react';

import { SurfCustomerSelect } from './SurfCustomerSelect';

const mockCustomersQuery = jest.fn();
const mockGetValues = jest.fn();

jest.mock('pydantic-forms', () => ({
    ...jest.requireActual('pydantic-forms'),
    useGetForm: () => ({ getValues: mockGetValues }),
}));

jest.mock('@orchestrator-ui/orchestrator-ui-components', () => ({
    ...jest.requireActual('@orchestrator-ui/orchestrator-ui-components'),
    useGetCustomersQuery: () => mockCustomersQuery(),
}));

const field = { id: 'customer_id' } as PydanticFormField;

const messages = {
    widgets: {
        customer: {
            loading: 'Loading customers',
            placeholder: 'Select customer',
        },
    },
};

const renderSelect = (initialValue?: string, onChange = jest.fn()) => {
    const ControlledSelect = () => {
        const [value, setValue] = React.useState<string | undefined | null>(
            initialValue,
        );

        return (
            <SurfCustomerSelect
                pydanticFormField={field}
                value={value}
                onChange={(newValue) => {
                    setValue(newValue);
                    onChange(newValue);
                }}
                onBlur={() => undefined}
                name={field.id}
            />
        );
    };

    render(
        <NextIntlClientProvider locale="en-GB" messages={messages}>
            <EuiProvider modify={wfoThemeModifications}>
                <ControlledSelect />
            </EuiProvider>
        </NextIntlClientProvider>,
    );
    return onChange;
};

describe('SurfCustomerSelect', () => {
    beforeEach(() => {
        mockGetValues.mockReset();
        mockCustomersQuery.mockReturnValue({
            data: [
                {
                    customerId: 'customer-1',
                    fullname: 'Centrum Wiskunde & Informatica',
                    shortcode: 'CWI',
                },
                {
                    customerId: 'customer-2',
                    fullname: 'University of Amsterdam',
                    shortcode: 'UVA',
                },
                {
                    customerId: 'customer-3',
                    fullname: 'Customer without abbreviation',
                    shortcode: '',
                },
            ],
            isLoading: false,
        });
    });

    it.each(['wiskunde', 'cwi'])(
        'filters by customer name or abbreviation: %s',
        (search) => {
            const onChange = renderSelect();
            fireEvent.change(screen.getByRole('combobox'), {
                target: { value: search },
            });

            expect(
                screen.getByText('CWI - Centrum Wiskunde & Informatica'),
            ).not.toBeNull();
            expect(
                screen.queryByText('UVA - University of Amsterdam'),
            ).toBeNull();
            fireEvent.click(
                screen.getByText('CWI - Centrum Wiskunde & Informatica'),
            );
            expect(onChange).toHaveBeenCalledWith('customer-1');
        },
    );

    it('selects the customer ID and shows the name when the abbreviation is missing', () => {
        const onChange = renderSelect();
        fireEvent.change(screen.getByRole('combobox'), {
            target: { value: 'without abbreviation' },
        });
        fireEvent.click(screen.getByText('Customer without abbreviation'));

        expect(onChange).toHaveBeenCalledWith('customer-3');
        expect(
            screen.getByText('Customer without abbreviation'),
        ).not.toBeNull();
    });

    it('displays the selected customer with its abbreviation', () => {
        renderSelect('customer-1');

        expect(
            screen.getByText('CWI - Centrum Wiskunde & Informatica'),
        ).not.toBeNull();
    });

    it('retains the initial customer while options are loading', () => {
        mockGetValues.mockReturnValue('customer-1');
        mockCustomersQuery.mockReturnValue({
            data: undefined,
            isLoading: true,
        });
        renderSelect('customer-1');

        expect(screen.getByText('Loading')).not.toBeNull();
    });
});
