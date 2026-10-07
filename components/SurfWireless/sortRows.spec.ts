import { SortOrder } from '@orchestrator-ui/orchestrator-ui-components';

import { sortRows } from './sortRows';

type Row = { name: string; uptime: number | null; nested?: { label: string } };

const rows: Row[] = [
    { name: 'AP-10', uptime: 5, nested: { label: 'b' } },
    { name: 'ap-2', uptime: null, nested: { label: 'c' } },
    { name: 'AP-1', uptime: 20, nested: { label: 'a' } },
];

const names = (sorted: Row[]) => sorted.map(({ name }) => name);

describe('sortRows', () => {
    it('orders strings naturally and ignores case', () => {
        expect(
            names(sortRows(rows, { field: 'name', sortOrder: SortOrder.ASC })),
        ).toEqual(['AP-1', 'ap-2', 'AP-10']);
    });

    it('reverses for descending', () => {
        expect(
            names(sortRows(rows, { field: 'name', sortOrder: SortOrder.DESC })),
        ).toEqual(['AP-10', 'ap-2', 'AP-1']);
    });

    it.each([SortOrder.ASC, SortOrder.DESC])(
        'keeps empty values last when sorting %s',
        (sortOrder) => {
            expect(
                names(sortRows(rows, { field: 'uptime', sortOrder })).at(-1),
            ).toBe('ap-2');
        },
    );

    it('sorts an object column by the value it is mapped to', () => {
        expect(
            names(
                sortRows(
                    rows,
                    { field: 'nested', sortOrder: SortOrder.ASC },
                    { nested: (row) => row.nested?.label },
                ),
            ),
        ).toEqual(['AP-1', 'AP-10', 'ap-2']);
    });

    it('does not reorder the input', () => {
        const input = [...rows];
        sortRows(input, { field: 'name', sortOrder: SortOrder.ASC });
        expect(input).toEqual(rows);
    });
});
