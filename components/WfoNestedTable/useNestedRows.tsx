import React, { useState } from 'react';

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

    return {
        uniqueRowIdToExpandedRowMap,
        toggleExpandedRow,
    };
};
