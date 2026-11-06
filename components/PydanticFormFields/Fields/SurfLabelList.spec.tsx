import React from 'react';

import type { PydanticFormField } from 'pydantic-forms';

import { EuiProvider } from '@elastic/eui';
import { wfoThemeModifications } from '@orchestrator-ui/orchestrator-ui-components';
import { fireEvent, render, screen } from '@testing-library/react';

import { SurfLabelList } from './SurfLabelList';

jest.mock('next-intl', () => ({
    useTranslations: () => (key: string, values?: Record<string, string>) =>
        values?.item ? `${key} ${values.item}` : key,
}));

const PRIMARY = '10.1.32.32/28 with prefix_id: 29690';
const SECONDARY = '10.1.32.48/28 with prefix_id: 29691';

const ControlledField = ({
    initialItems,
    onChange,
    disabled,
}: {
    initialItems: string[];
    onChange: (value: string[]) => void;
    disabled?: boolean;
}) => {
    const [value, setValue] = React.useState<string[]>(initialItems);
    const field = {
        id: 'size_l2_ipv4_secondary_prefixes',
        default: initialItems,
    } as unknown as PydanticFormField;

    return (
        <EuiProvider modify={wfoThemeModifications}>
            <SurfLabelList
                pydanticFormField={field}
                value={value}
                onChange={(newValue: string[]) => {
                    setValue(newValue);
                    onChange(newValue);
                }}
                onBlur={() => undefined}
                name={field.id}
                disabled={disabled}
            />
        </EuiProvider>
    );
};

describe('SurfLabelList', () => {
    it('shows every current item', () => {
        render(
            <ControlledField
                initialItems={[PRIMARY, SECONDARY]}
                onChange={jest.fn()}
            />,
        );

        expect(screen.getByText(PRIMARY)).toBeInTheDocument();
        expect(screen.getByText(SECONDARY)).toBeInTheDocument();
    });

    it('shows that no items are available when the list is empty', () => {
        render(<ControlledField initialItems={[]} onChange={jest.fn()} />);

        expect(screen.getByText('noItemsAvailable')).toBeInTheDocument();
    });

    it('removes an item from the value but keeps showing it', () => {
        const onChange = jest.fn();
        render(
            <ControlledField
                initialItems={[PRIMARY, SECONDARY]}
                onChange={onChange}
            />,
        );

        fireEvent.click(screen.getByLabelText(`remove ${PRIMARY}`));

        expect(onChange).toHaveBeenLastCalledWith([SECONDARY]);
        expect(screen.getByText(PRIMARY)).toBeInTheDocument();
        expect(
            screen.getByLabelText(`undoRemove ${PRIMARY}`),
        ).toBeInTheDocument();
    });

    it('restores a removed item in its original position', () => {
        const onChange = jest.fn();
        render(
            <ControlledField
                initialItems={[PRIMARY, SECONDARY]}
                onChange={onChange}
            />,
        );

        fireEvent.click(screen.getByLabelText(`remove ${PRIMARY}`));
        fireEvent.click(screen.getByLabelText(`undoRemove ${PRIMARY}`));

        expect(onChange).toHaveBeenLastCalledWith([PRIMARY, SECONDARY]);
    });

    it('does not show remove buttons when disabled', () => {
        render(
            <ControlledField
                initialItems={[PRIMARY]}
                onChange={jest.fn()}
                disabled
            />,
        );

        expect(screen.getByText(PRIMARY)).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
