import React, { ReactNode } from 'react';

import {
    toObjectWithSortedKeys,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ColumnType,
    WfoTableControlColumnConfigItem,
    WfoTableDataColumnConfigItem,
    WfoTableProps,
    getWfoTableStyles,
} from '@/components';

export type WfoTableDataRowsProps<T extends object> = Pick<
    WfoTableProps<T>,
    | 'data'
    | 'columnConfig'
    | 'hiddenColumns'
    | 'columnOrder'
    | 'rowExpandingConfiguration'
    | 'onRowClick'
    | 'className'
>;

export const WfoTableDataRows = <T extends object>({
    data,
    columnConfig,
    hiddenColumns = [],
    columnOrder = [],
    rowExpandingConfiguration,
    onRowClick,
    className,
}: WfoTableDataRowsProps<T>) => {
    const { cellStyle, rowStyle, dataRowStyle, clickableStyle, setWidth } =
        useWithOrchestratorTheme(getWfoTableStyles);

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
    const visibleColumns = tableHeadersEntries.filter(
        ([columnId]) => !hiddenColumns.includes(columnId as keyof T),
    );

    return data.map((row, index) => (
        <>
            <tr
                className={className}
                key={index}
                css={[rowStyle, dataRowStyle, onRowClick && clickableStyle]}
                onClick={() => onRowClick?.(row)}
            >
                {visibleColumns.map(([key, columnConfig]) => {
                    if (columnConfig.columnType === ColumnType.CONTROL) {
                        return (
                            <td
                                colSpan={
                                    columnConfig.numberOfColumnsToSpan ?? 1
                                }
                                key={key}
                                css={[cellStyle, setWidth(columnConfig.width)]}
                            >
                                <div>{columnConfig.renderControl(row)}</div>
                            </td>
                        );
                    }

                    // Currently there is not a good way to tell Typescript that in some cases
                    // key is of type "keyof T"
                    const result = row[key as keyof T];
                    return (
                        <td
                            key={key}
                            css={[cellStyle, setWidth(columnConfig.width)]}
                        >
                            <div>
                                {columnConfig.renderData?.(result, row) ??
                                    result?.toString()}
                            </div>
                        </td>
                    );
                })}
            </tr>

            {/* Todo: it works, but it is unreadable code */}
            {rowExpandingConfiguration &&
                Object.entries(
                    rowExpandingConfiguration.uniqueRowIdToExpandedRowMap,
                )
                    .map(([key, value]): [key: string, value: ReactNode] => [
                        key.toLowerCase(),
                        value,
                    ])
                    .filter(
                        ([key]) =>
                            key ===
                            (
                                row[
                                    rowExpandingConfiguration.uniqueRowId
                                ] as string
                            ).toLowerCase(),
                    )
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                    .map(([key, value]) => value)}
        </>
    ));
};
