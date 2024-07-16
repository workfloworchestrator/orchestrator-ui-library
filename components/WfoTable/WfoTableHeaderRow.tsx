import React from 'react';

import {
    WfoTableHeaderCell,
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

export type WfoTableHeaderRowProps<T extends object> = Pick<
    WfoTableProps<T>,
    | 'columnConfig'
    | 'hiddenColumns'
    | 'columnOrder'
    | 'dataSorting'
    | 'onUpdateDataSorting'
    | 'onUpdateDataSearch'
    | 'className'
>;

export const WfoTableHeaderRow = <T extends object>({
    columnConfig,
    columnOrder = [],
    hiddenColumns = [],
    dataSorting = [],
    onUpdateDataSorting,
    onUpdateDataSearch,
    className,
}: WfoTableHeaderRowProps<T>) => {
    const { cellStyle, rowStyle, setWidth } =
        useWithOrchestratorTheme(getWfoTableStyles);

    // Todo same code as WfoTableDataRows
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

    return (
        <>
            <tr className={className} css={rowStyle}>
                {visibleColumns.map(([key, columnConfig]) => {
                    const dataSortingConfiguration = dataSorting.find(
                        (dataSorting) => dataSorting.field === key,
                    );

                    if (columnConfig.columnType === ColumnType.DATA) {
                        return (
                            <th
                                colSpan={columnConfig.numberOfColumnsToSpan}
                                key={key}
                                css={[
                                    cellStyle,
                                    // remove this line to always have the headers fully readable
                                    setWidth(columnConfig.width),
                                ]}
                            >
                                <WfoTableHeaderCell
                                    fieldName={key}
                                    sortOrder={
                                        dataSortingConfiguration?.sortOrder
                                    }
                                    onSetSortOrder={
                                        columnConfig.isSortable
                                            ? (updatedSortOrder) =>
                                                  onUpdateDataSorting?.({
                                                      // Currently there is not a good way to tell Typescript that in some cases
                                                      // key is of type "keyof T"
                                                      field: key as keyof T,
                                                      sortOrder:
                                                          updatedSortOrder,
                                                  })
                                            : undefined
                                    }
                                    onSearch={
                                        columnConfig.isFilterable
                                            ? (searchText) =>
                                                  onUpdateDataSearch?.({
                                                      field: key as keyof T,
                                                      searchText,
                                                  })
                                            : undefined
                                    }
                                >
                                    {columnConfig.label?.toString()}
                                </WfoTableHeaderCell>
                            </th>
                        );
                    }

                    // Control column
                    return (
                        <th
                            key={key}
                            colSpan={columnConfig.numberOfColumnsToSpan}
                            css={[cellStyle, setWidth(columnConfig.width)]}
                        >
                            <div>{columnConfig.label?.toString() || ''}</div>
                        </th>
                    );
                })}
            </tr>
        </>
    );
};
