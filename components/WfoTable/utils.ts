import {
    TableColumnKeys,
    toObjectWithSortedKeys,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    WfoTableColumnConfig,
    WfoTableControlColumnConfigItem,
    WfoTableDataColumnConfigItem,
} from '@/components';

export const getSortedVisibleColumns = <T extends object>(
    columnConfig: WfoTableColumnConfig<T>,
    columnOrder: TableColumnKeys<T>,
    hiddenColumns: TableColumnKeys<T>,
) => {
    const tableHeadersEntries: Array<
        [
            string,
            (
                | WfoTableControlColumnConfigItem<T>
                | WfoTableDataColumnConfigItem<T, keyof T>
            ),
        ]
    > = Object.entries(
        toObjectWithSortedKeys(
            columnConfig,
            columnOrder.map((value) => value.toString()),
        ),
    );

    return tableHeadersEntries.filter(
        ([columnId]) => !hiddenColumns.includes(columnId as keyof T),
    );
};
