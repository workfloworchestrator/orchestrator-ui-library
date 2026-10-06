import React, { useState } from 'react';

import { EuiButtonIcon } from '@elastic/eui';
import {
    ColumnType,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    WfoTableDataNestedRows,
    WfoTableDataNestedRowsProps,
} from '@/components';

export type UseNestedRowsProps<T extends object> = Pick<
    WfoTableDataNestedRowsProps<T>,
    'data' | 'columnConfig' | 'uniqueRowId' | 'getNestedRows' | 'nestingLevel'
>;

export const useNestedRows = <T extends object>({
    data,
    columnConfig,
    uniqueRowId,
    getNestedRows,
    nestingLevel = 1,
}: UseNestedRowsProps<T>) => {
    const [expandedRowIds, setExpandedRowIds] = useState<string[]>([]);
    const toggleExpandedRow = (groupName: string) => {
        setExpandedRowIds((prevState) => {
            // Collapse group
            if (prevState.includes(groupName)) {
                return prevState.filter((value) => value !== groupName);
            }

            // Expand group
            return [...prevState, groupName];
        });
    };

    const allUniqueRowIdToExpandedRowEntries = data.map((d) => [
        d[uniqueRowId],
        <>
            {data
                .filter((value) => value[uniqueRowId] === d[uniqueRowId])
                .map((value, index) => (
                    <WfoTableDataNestedRows
                        key={`${nestingLevel}-${index}`}
                        data={getNestedRows(value)}
                        columnConfig={columnConfig}
                        uniqueRowId={uniqueRowId}
                        nestingLevel={nestingLevel + 1}
                        getNestedRows={getNestedRows}
                    />
                ))}
        </>,
    ]);

    const uniqueRowIdToExpandedRowEntries =
        allUniqueRowIdToExpandedRowEntries.filter((value) => {
            const key = value[0] ?? '';
            return expandedRowIds.includes(key.toString());
        });
    const uniqueRowIdToExpandedRowMap = Object.fromEntries(
        uniqueRowIdToExpandedRowEntries,
    );

    const innerTableColumnConfig: WfoTableColumnConfig<T> = {
        expandButton: {
            columnType: ColumnType.CONTROL,
            renderControl: (row: T) => {
                const rowId = row[uniqueRowId];
                const nestedRows = getNestedRows(row);

                if (nestedRows.length === 0 || !rowId) {
                    return null;
                }

                const isExpanded = Object.prototype.hasOwnProperty.call(
                    uniqueRowIdToExpandedRowMap,
                    rowId.toString(),
                );

                return (
                    <EuiButtonIcon
                        onClick={() => toggleExpandedRow(rowId.toString())}
                        iconType={
                            isExpanded
                                ? 'chevronSingleDown'
                                : 'chevronSingleRight'
                        }
                    />
                );
            },
        },
        ...columnConfig,
    };

    return {
        uniqueRowIdToExpandedRowMap,
        innerTableColumnConfig,
    };
};
