import React from 'react';

import { EuiButtonIcon } from '@elastic/eui';
import {
    CONTROL_CELL_CLASS,
    ColumnType,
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
    const { uniqueRowIdToExpandedRowMap, toggleExpandedRow } = useNestedRows({
        data,
        columnConfig,
        uniqueRowId,
        getNestedRows,
    });

    return (
        <WfoTableDataRows
            data={data}
            columnConfig={{
                // Todo duplicate button!!!
                expandButton: {
                    columnType: ColumnType.CONTROL,
                    renderControl: (row: T) => {
                        const rowId = row[uniqueRowId];
                        const nestedRows = getNestedRows(row);

                        if (nestedRows.length === 0 || !rowId) {
                            return null;
                        }

                        const isExpanded =
                            uniqueRowIdToExpandedRowMap.hasOwnProperty(
                                rowId.toString(),
                            );

                        return (
                            <EuiButtonIcon
                                onClick={() =>
                                    toggleExpandedRow(rowId.toString())
                                }
                                iconType={
                                    isExpanded ? 'arrowDown' : 'arrowRight'
                                }
                            />
                        );
                    },
                },
                ...columnConfig,
            }}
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
