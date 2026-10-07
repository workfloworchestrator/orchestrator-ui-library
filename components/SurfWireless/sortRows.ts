import {
    SortOrder,
    WfoDataSorting,
} from '@orchestrator-ui/orchestrator-ui-components';

type SortValue = string | number | boolean | null | undefined;

const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: 'base',
});

const compareValues = (a: SortValue, b: SortValue): number => {
    if (typeof a === 'string' && typeof b === 'string') {
        // Natural order, case-insensitive: "AP-2" before "AP-10", "ap-1" next to "AP-1".
        return collator.compare(a, b);
    }
    return a === b ? 0 : (a as number) > (b as number) ? 1 : -1;
};

const isEmpty = (value: SortValue) =>
    value === null || value === undefined || value === '';

/**
 * The rows sorted on one column, client side.
 *
 * Empty values go last in either direction, so flipping the sort does not bury the rows that
 * have data under the ones that do not. `sortValues` maps a column whose cell holds an object
 * (e.g. wifiLocation) onto the value it should sort by.
 */
export const sortRows = <T extends object>(
    rows: T[],
    { field, sortOrder }: WfoDataSorting<T>,
    sortValues: Partial<Record<keyof T, (row: T) => SortValue>> = {},
): T[] => {
    const valueOf = sortValues[field] ?? ((row: T) => row[field] as SortValue);
    const direction = sortOrder === SortOrder.DESC ? -1 : 1;

    return [...rows].sort((a, b) => {
        const aValue = valueOf(a);
        const bValue = valueOf(b);
        if (isEmpty(aValue) || isEmpty(bValue)) {
            return Number(isEmpty(aValue)) - Number(isEmpty(bValue));
        }
        return direction * compareValues(aValue, bValue);
    });
};
