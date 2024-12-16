import React, { useState } from 'react';

import { EuiButtonIcon } from '@elastic/eui';
import {
    ColumnType,
    WfoTableDataRows,
    WfoTableDataRowsProps,
} from '@orchestrator-ui/orchestrator-ui-components';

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
            // value[0] is a subscriptionId
            const key = value[0] ?? '';
            return expandedRowIds.includes(key.toString());
        });

    const uniqueRowIdToExpandedRowMap = Object.fromEntries(
        uniqueRowIdToExpandedRowEntries,
    );

    return (
        <WfoTableDataRows
            data={data}
            columnConfig={{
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
            // Todo: introduce variables for the classNames
            css={{
                'td.control-cell:first-child > div': {
                    marginLeft: `${50 + nestingLevel * 25}px`,
                },
                'td.data-cell > div': {
                    marginLeft: `${nestingLevel * 25}px`,
                },
            }}
        />
    );
};
