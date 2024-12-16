import React from 'react';

import {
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
    const uniqueRowIdToExpandedRowMap = data.map((d) => [
        d[uniqueRowId],
        <>
            {data
                .filter((value) => value[uniqueRowId] === d[uniqueRowId])
                .map((value, index) => (
                    <WfoTableDataNestedRows
                        key={index}
                        data={getNestedRows(value)}
                        columnConfig={columnConfig}
                        uniqueRowId={uniqueRowId}
                        nestingLevel={nestingLevel + 1}
                        getNestedRows={getNestedRows}
                    />
                ))}
        </>,
    ]);

    return (
        <WfoTableDataRows
            data={data}
            columnConfig={columnConfig}
            rowExpandingConfiguration={{
                uniqueRowId,
                uniqueRowIdToExpandedRowMap: Object.fromEntries(
                    uniqueRowIdToExpandedRowMap,
                ),
            }}
            className={className}
            // Todo: introduce variables for the classNames
            css={{
                'td.control-cell:first-child > div': {
                    marginLeft: `${50 + nestingLevel * 25}px`,
                },
                'td.data-cell > div': {
                    marginLeft: `25px`,
                },
            }}
        />
    );
};
