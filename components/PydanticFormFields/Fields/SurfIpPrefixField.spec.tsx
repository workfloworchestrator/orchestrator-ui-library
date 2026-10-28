import React from 'react';
import { Controller, useForm } from 'react-hook-form';

import {
    PydanticFormField,
    getMatcher,
    getZodValidationObject,
} from 'pydantic-forms';

import { EuiProvider } from '@elastic/eui';
import { wfoThemeModifications } from '@orchestrator-ui/orchestrator-ui-components';
import { render, screen } from '@testing-library/react';
import userEvent, { UserEvent } from '@testing-library/user-event';

import { surfPydanticFormComponentMatcherExtender } from '@/components/PydanticFormFields/surfPydanticFormComponentMatcher';

import { SurfIpPrefixField } from './SurfIpPrefixField';

const mockRouter = {
    isReady: true,
    query: {} as Record<string, string | string[]>,
};

jest.mock('next/router', () => ({ useRouter: () => mockRouter }));

const FIELD_ID = 'ip_prefix';

const ipPrefixField = {
    id: FIELD_ID,
    title: 'IP prefix',
    type: 'string',
    format: 'text',
    required: true,
    validations: {},
    attributes: {},
    properties: {},
} as unknown as PydanticFormField;

// Uses the same matcher and zod schema creation pydantic-forms uses when the form is submitted
const validationSchema = getZodValidationObject(
    { [FIELD_ID]: ipPrefixField },
    getMatcher(surfPydanticFormComponentMatcherExtender),
);

type FieldValue = string | null | undefined;

const ControlledForm = ({
    initialValue,
    disabled,
    onValueChange,
}: {
    initialValue?: FieldValue;
    disabled?: boolean;
    onValueChange?: (value: FieldValue) => void;
}) => {
    const [value, setValue] = React.useState<FieldValue>(initialValue);
    const [result, setResult] = React.useState<string>();

    const handleChange = React.useCallback(
        (nextValue: FieldValue) => {
            onValueChange?.(nextValue);
            setValue(nextValue);
        },
        [onValueChange],
    );

    return (
        <EuiProvider modify={wfoThemeModifications}>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    const parsed = validationSchema.safeParse({
                        [FIELD_ID]: value,
                    });
                    setResult(
                        parsed.success
                            ? 'valid'
                            : parsed.error.issues[0]?.message,
                    );
                }}
            >
                <SurfIpPrefixField
                    pydanticFormField={ipPrefixField}
                    value={value}
                    onChange={handleChange}
                    onBlur={() => undefined}
                    name={FIELD_ID}
                    disabled={disabled}
                />
                <button type="submit">submit</button>
            </form>
            {result && <div data-testid="submit-result">{result}</div>}
        </EuiProvider>
    );
};

const getInput = () => screen.getByTestId(FIELD_ID) as HTMLInputElement;

const submit = async (user: UserEvent) => {
    await user.click(screen.getByRole('button', { name: 'submit' }));
    return screen.getByTestId('submit-result').textContent;
};

describe('SurfIpPrefixField', () => {
    let user: UserEvent;

    beforeEach(() => {
        mockRouter.isReady = true;
        mockRouter.query = {};
        user = userEvent.setup();
    });

    describe('empty value', () => {
        let consoleErrorSpy: jest.SpyInstance;

        beforeEach(() => {
            consoleErrorSpy = jest
                .spyOn(console, 'error')
                .mockImplementation(() => undefined);
        });

        afterEach(() => {
            consoleErrorSpy.mockRestore();
        });

        const getReactInputWarnings = () =>
            consoleErrorSpy.mock.calls
                .map((args) => args.join(' '))
                .filter(
                    (message) =>
                        message.includes('uncontrolled') ||
                        message.includes('should not be null'),
                );

        it.each([
            ['undefined', undefined],
            ['null', null],
        ])(
            'renders an empty controlled input when value is %s',
            (_, initialValue) => {
                render(<ControlledForm initialValue={initialValue} />);

                expect(getInput().value).toBe('');
                expect(getReactInputWarnings()).toEqual([]);
            },
        );

        it('stays a controlled input when going from empty to filled and back', async () => {
            render(<ControlledForm />);

            await user.type(getInput(), '10.0.0.0/8');
            await user.clear(getInput());

            expect(getInput().value).toBe('');
            expect(getReactInputWarnings()).toEqual([]);
        });
    });

    describe('initial value', () => {
        it('shows the provided value without changing it', () => {
            const onValueChange = jest.fn();

            render(
                <ControlledForm
                    initialValue="10.0.0.0/8"
                    onValueChange={onValueChange}
                />,
            );

            expect(getInput().value).toBe('10.0.0.0/8');
            expect(onValueChange).not.toHaveBeenCalled();
        });

        it('prefers the provided value over the query parameters', () => {
            mockRouter.query = { prefix: '192.168.0.0', prefixlen: '16' };
            const onValueChange = jest.fn();

            render(
                <ControlledForm
                    initialValue="10.0.0.0/8"
                    onValueChange={onValueChange}
                />,
            );

            expect(getInput().value).toBe('10.0.0.0/8');
            expect(onValueChange).not.toHaveBeenCalled();
        });

        it('prefills the form value from the prefix and prefixlen query parameters', () => {
            mockRouter.query = { prefix: '192.168.0.0', prefixlen: '16' };
            const onValueChange = jest.fn();

            render(<ControlledForm onValueChange={onValueChange} />);

            expect(getInput().value).toBe('192.168.0.0/16');
            expect(onValueChange).toHaveBeenCalledTimes(1);
            expect(onValueChange).toHaveBeenCalledWith('192.168.0.0/16');
        });

        it('stays empty without a value and without query parameters', () => {
            const onValueChange = jest.fn();

            render(<ControlledForm onValueChange={onValueChange} />);

            expect(getInput().value).toBe('');
            expect(onValueChange).not.toHaveBeenCalled();
        });

        it.each([
            ['only prefix', { prefix: '192.168.0.0' }],
            ['only prefixlen', { prefixlen: '16' }],
            ['empty prefix', { prefix: '', prefixlen: '16' }],
            ['empty prefixlen', { prefix: '192.168.0.0', prefixlen: '' }],
            [
                'repeated query parameters',
                { prefix: ['192.168.0.0', '10.0.0.0'], prefixlen: '16' },
            ],
        ])('does not prefill with %s', (_, query) => {
            mockRouter.query = query;
            const onValueChange = jest.fn();

            render(<ControlledForm onValueChange={onValueChange} />);

            expect(getInput().value).toBe('');
            expect(onValueChange).not.toHaveBeenCalled();
        });

        it('waits for the router to be ready before prefilling', () => {
            mockRouter.isReady = false;
            mockRouter.query = {};
            const onValueChange = jest.fn();
            const { rerender } = render(
                <ControlledForm onValueChange={onValueChange} />,
            );

            expect(getInput().value).toBe('');
            expect(onValueChange).not.toHaveBeenCalled();

            mockRouter.isReady = true;
            mockRouter.query = { prefix: '192.168.0.0', prefixlen: '16' };
            rerender(<ControlledForm onValueChange={onValueChange} />);

            expect(getInput().value).toBe('192.168.0.0/16');
            expect(onValueChange).toHaveBeenCalledTimes(1);
        });

        it('does not overwrite input typed before the router was ready', async () => {
            mockRouter.isReady = false;
            const { rerender } = render(<ControlledForm />);

            await user.type(getInput(), '10.0.0.0/8');

            mockRouter.isReady = true;
            mockRouter.query = { prefix: '192.168.0.0', prefixlen: '16' };
            rerender(<ControlledForm />);

            expect(getInput().value).toBe('10.0.0.0/8');
        });
    });

    describe('user input', () => {
        it('passes typed values to the form', async () => {
            const onValueChange = jest.fn();
            render(<ControlledForm onValueChange={onValueChange} />);

            await user.type(getInput(), '10.0.0.0/8');

            expect(getInput().value).toBe('10.0.0.0/8');
            expect(onValueChange).toHaveBeenLastCalledWith('10.0.0.0/8');
        });

        it('sets the form value to undefined when the field is cleared', async () => {
            const onValueChange = jest.fn();
            render(
                <ControlledForm
                    initialValue="10.0.0.0/8"
                    onValueChange={onValueChange}
                />,
            );

            await user.clear(getInput());

            expect(getInput().value).toBe('');
            expect(onValueChange).toHaveBeenLastCalledWith(undefined);
        });

        it('does not restore the prefilled value after the field is cleared', async () => {
            mockRouter.query = { prefix: '192.168.0.0', prefixlen: '16' };
            render(<ControlledForm />);
            expect(getInput().value).toBe('192.168.0.0/16');

            await user.clear(getInput());

            expect(getInput().value).toBe('');
        });

        it('ignores typing when disabled', async () => {
            const onValueChange = jest.fn();
            render(
                <ControlledForm
                    initialValue="10.0.0.0/8"
                    onValueChange={onValueChange}
                    disabled
                />,
            );

            await user.type(getInput(), '1');

            expect(getInput()).toBeDisabled();
            expect(getInput().value).toBe('10.0.0.0/8');
            expect(onValueChange).not.toHaveBeenCalled();
        });
    });

    describe('validation on submit', () => {
        it('accepts a provided value', async () => {
            render(<ControlledForm initialValue="10.0.0.0/8" />);

            expect(await submit(user)).toBe('valid');
        });

        it('accepts a value prefilled from the query parameters', async () => {
            mockRouter.query = { prefix: '192.168.0.0', prefixlen: '16' };
            render(<ControlledForm />);

            expect(await submit(user)).toBe('valid');
        });

        it('accepts a typed value', async () => {
            render(<ControlledForm />);

            await user.type(getInput(), '10.0.0.0/8');

            expect(await submit(user)).toBe('valid');
        });

        it('rejects an untouched empty field', async () => {
            render(<ControlledForm />);

            expect(await submit(user)).toBe('Field is required');
        });

        it('rejects a cleared field', async () => {
            render(<ControlledForm initialValue="10.0.0.0/8" />);

            await user.clear(getInput());

            expect(await submit(user)).toBe('Field is required');
        });

        it('rejects a cleared prefilled field', async () => {
            mockRouter.query = { prefix: '192.168.0.0', prefixlen: '16' };
            render(<ControlledForm />);

            await user.clear(getInput());

            expect(await submit(user)).toBe('Field is required');
        });

        it('accepts a field that is cleared and typed again', async () => {
            render(<ControlledForm initialValue="10.0.0.0/8" />);

            await user.clear(getInput());
            await user.type(getInput(), '172.16.0.0/12');

            expect(await submit(user)).toBe('valid');
        });
    });

    describe('inside react-hook-form', () => {
        // Mirrors how pydantic-forms renders the field: useForm({ values }) resets the form
        // in its mount effect, which runs after the field's own effects
        const ReactHookForm = () => {
            const defaultValues = React.useMemo<Record<string, unknown>>(
                () => ({ product: 'x' }),
                [],
            );
            const form = useForm<Record<string, unknown>>({
                mode: 'all',
                defaultValues,
                values: defaultValues,
            });

            return (
                <EuiProvider modify={wfoThemeModifications}>
                    <Controller
                        name={FIELD_ID}
                        control={form.control}
                        render={({ field }) => (
                            <SurfIpPrefixField
                                {...field}
                                value={field.value ?? ''}
                                onChange={(value: unknown) =>
                                    field.onChange(value)
                                }
                                pydanticFormField={ipPrefixField}
                            />
                        )}
                    />
                    <div data-testid="form-value">
                        {String(form.watch(FIELD_ID))}
                    </div>
                </EuiProvider>
            );
        };

        it('keeps the prefill when the form resets to its initial values on mount', () => {
            mockRouter.query = { prefix: '145.48.5.0', prefixlen: '24' };

            render(<ReactHookForm />);

            expect(getInput().value).toBe('145.48.5.0/24');
            expect(screen.getByTestId('form-value').textContent).toBe(
                '145.48.5.0/24',
            );
        });

        it('does not restore the prefill after the user clears the field', async () => {
            mockRouter.query = { prefix: '145.48.5.0', prefixlen: '24' };
            render(<ReactHookForm />);

            await user.clear(getInput());

            expect(getInput().value).toBe('');
            expect(screen.getByTestId('form-value').textContent).toBe(
                'undefined',
            );
        });
    });
});
