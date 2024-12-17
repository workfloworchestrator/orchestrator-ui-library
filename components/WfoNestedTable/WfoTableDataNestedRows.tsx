import React from 'react';

import {
    CONTROL_CELL_CLASS,
    DATA_CELL_CLASS,
    WfoTableDataRows,
    WfoTableDataRowsProps,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useNestedRows } from './useNestedRows';

export type WfoTableDataNestedRowsProps<T extends object> = Pick<
    WfoTableDataRowsProps<T>,
    'data' | 'columnConfig' | 'className'
> & {
    uniqueRowId: Extract<keyof T, string>;
    nestingLevel?: number;
    getNestedRows: (row: T) => T[];
};

export const WfoTableDataNestedRows = <T extends object>({
    data,
    columnConfig,
    uniqueRowId,
    nestingLevel = 1,
    getNestedRows,
    className,
}: WfoTableDataNestedRowsProps<T>) => {
    const { uniqueRowIdToExpandedRowMap, innerTableColumnConfig } =
        useNestedRows({
            data,
            columnConfig,
            uniqueRowId,
            getNestedRows,
        });

    return (
        <WfoTableDataRows
            data={data}
            columnConfig={innerTableColumnConfig}
            rowExpandingConfiguration={{
                uniqueRowId,
                uniqueRowIdToExpandedRowMap,
            }}
            className={className}
            css={{
                [`td.${CONTROL_CELL_CLASS}:first-child > div`]: {
                    marginLeft: `${50 + nestingLevel * 25}px`,
                },
                [`td.${DATA_CELL_CLASS} > div`]: {
                    marginLeft: `${nestingLevel * 25}px`,
                },
            }}
        />
    );
};
