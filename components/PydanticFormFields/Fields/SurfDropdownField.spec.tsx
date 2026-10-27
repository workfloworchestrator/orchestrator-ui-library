import React from 'react';

import { NextIntlClientProvider } from 'next-intl';
import type { PydanticFormField } from 'pydantic-forms';

import { EuiProvider } from '@elastic/eui';
import { wfoThemeModifications } from '@orchestrator-ui/orchestrator-ui-components';
import { fireEvent, render, screen } from '@testing-library/react';

import messages from '../../../translations/en-GB.json';
import { SurfDropdownField } from './SurfDropdownField';

const mockRouter = {
    isReady: true,
    asPath: '/tasks/new/example_task?priority=0&extra=kept#form',
    query: {} as Record<string, string>,
};

jest.mock('next/router', () => ({ useRouter: () => mockRouter }));

const ControlledField = ({
    field,
    initialValue,
    disabled,
}: {
    field: PydanticFormField;
    initialValue?: string | number | null;
    disabled?: boolean;
}) => {
    const [value, setValue] = React.useState(initialValue);

    return (
        <NextIntlClientProvider locale="en-GB" messages={messages}>
            <EuiProvider modify={wfoThemeModifications}>
                <SurfDropdownField
                    pydanticFormField={field}
                    value={value}
                    onChange={setValue}
                    onBlur={() => undefined}
                    name={field.id}
                    disabled={disabled}
                />
            </EuiProvider>
        </NextIntlClientProvider>
    );
};

describe('SurfDropdownField local choices', () => {
    beforeEach(() => {
        mockRouter.isReady = true;
        mockRouter.query = {};
    });

    it('displays the selected circuit from the backend without changing its value', () => {
        mockRouter.query = { olo_circuit_id: '84' };
        const field = {
            id: 'olo_circuit_id',
            type: 'string',
            default: '42',
            options: [{ value: '42', label: 'Fiber Amsterdam - Utrecht' }],
        } as unknown as PydanticFormField;

        render(<ControlledField field={field} initialValue="42" disabled />);

        expect(screen.getByText('Fiber Amsterdam - Utrecht')).not.toBeNull();
        expect(screen.queryByRole('combobox')).toBeNull();
    });

    it('lets the user change an opted-in selection while preserving other URL parameters', () => {
        mockRouter.asPath =
            '/tasks/new/example_task?priority=0&extra=kept#form';
        mockRouter.query = {
            taskName: 'example_task',
            priority: '0',
            extra: 'kept',
        };
        const field = {
            id: 'priority',
            type: 'string',
            options: [{ value: '0', label: 'Normal' }],
            schema: {
                uniforms: {
                    allowReselect: true,
                },
            },
        } as unknown as PydanticFormField;

        render(<ControlledField field={field} initialValue="0" disabled />);

        const selectedOption = screen.getByText('Normal');
        const action = screen.getByRole('link', {
            name: 'Change selection',
        });
        expect(
            selectedOption.compareDocumentPosition(action) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        expect(action.getAttribute('href')).toBe(
            '/tasks/new/example_task?extra=kept#form',
        );
    });

    it('shows an ordinary dropdown without a change action', () => {
        mockRouter.query = { priority: 'normal' };
        const field = {
            id: 'priority',
            type: 'string',
            options: [{ value: 'normal', label: 'Normal' }],
        } as unknown as PydanticFormField;

        render(<ControlledField field={field} initialValue="normal" />);

        expect(screen.getByText('Normal')).not.toBeNull();
        expect(screen.queryByRole('link')).toBeNull();
    });

    it('waits for local options before initializing a URL value', () => {
        mockRouter.query = { priority: '0' };
        const field = { id: 'priority', type: 'string' } as PydanticFormField;
        const { rerender } = render(<ControlledField field={field} />);

        rerender(
            <ControlledField
                field={{ ...field, options: [{ value: '0', label: 'Normal' }] }}
            />,
        );

        expect(screen.getByText('Normal')).not.toBeNull();
    });

    it('preserves a valid zero value over URL prefill', () => {
        mockRouter.query = { priority: '1' };
        const field = {
            id: 'priority',
            type: 'string',
            options: [
                { value: 0, label: 'Normal' },
                { value: 1, label: 'High' },
            ],
        } as unknown as PydanticFormField;

        render(<ControlledField field={field} initialValue={0} />);

        expect(screen.getByText('Normal')).not.toBeNull();
        expect(screen.queryByText('High')).toBeNull();
    });

    it('does not restore the URL value after a user clears it', () => {
        mockRouter.query = { priority: '0' };
        const field = {
            id: 'priority',
            type: 'string',
            options: [{ value: 0, label: 'Normal' }],
        } as unknown as PydanticFormField;
        render(<ControlledField field={field} />);
        expect(screen.getByText('Normal')).not.toBeNull();

        fireEvent.keyDown(screen.getByRole('combobox'), {
            key: 'Backspace',
            code: 'Backspace',
        });

        expect(screen.queryByText('Normal')).toBeNull();
        expect(screen.getByText('Search and select value...')).not.toBeNull();
    });
});
