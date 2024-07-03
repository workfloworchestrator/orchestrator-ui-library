import React, { CSSProperties, ReactNode } from 'react';

import { EuiSpacer, EuiTablePagination } from '@elastic/eui';
import {
    DEFAULT_PAGE_SIZES,
    type WfoDataSearch,
    WfoDataSorting,
    WfoTableHeaderCell,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getWfoTableStyles } from '@/components/SurfNms/SurfNmsChassisDetailPage/WfoTable/styles';

// Todo list:
// DONE -- Make it possible to override styles
// DONE -- Make it possible to override header
// DONE -- Add loading indicator
// DONE-- Add non-data columns
// DONE -- Add custom rendering
// DONE -- Add sorting (onSort and ARRAY of current set sorting)
// DONE -- Add filtering (onFilter and ARRAY of current set filters)
// DONE -- Add pagination
// -- Hide columns
// -- Rearrange columns with an array

export type Pagination = {
    pageSize: number;
    pageIndex: number;
    totalItemCount: number;
    pageSizeOptions?: number[];
    onChangeItemsPerPage?: (pageSize: number) => void;
    onChangePage?: (pageIndex: number) => void;
};

export enum ColumnType {
    DATA = 'data',
    CONTROL = 'control',
}

export type WfoTableDataColumnConfigItem<
    T extends object,
    Property extends keyof T,
> = {
    label: string;
    width?: CSSProperties['width'];
    columnType: ColumnType.DATA;
    renderData?: (cellValue: T[Property], row: T) => ReactNode;
};

export type WfoTableControlColumnConfigItem<T extends object> = {
    label?: string;
    width?: CSSProperties['width'];
    columnType: ColumnType.CONTROL;
    renderControl: (row: T) => ReactNode;
};

export type WfoTableColumnConfig<T extends object> =
    | {
          [Property in keyof T]: WfoTableDataColumnConfigItem<T, Property>;
      }
    | {
          [key: string]: WfoTableControlColumnConfigItem<T>;
      };

export type WfoTableProps<T extends object> = {
    data: T[];
    columnConfig: WfoTableColumnConfig<T>;
    isLoading?: boolean;
    dataSorting?: WfoDataSorting<T>[];
    pagination?: Pagination;
    overrideHeader?: (
        tableHeaderEntries: Array<
            [
                string,
                (
                    | WfoTableControlColumnConfigItem<T>
                    | WfoTableDataColumnConfigItem<T, keyof T>
                ),
            ]
        >,
    ) => ReactNode;
    onUpdateDataSorting?: (updatedDataSorting: WfoDataSorting<T>) => void;
    onUpdateDataSearch?: (updatedDataSearch: WfoDataSearch<T>) => void;
    className?: string;
};

export const WfoTable = <T extends object>({
    data,
    columnConfig,
    isLoading = false,
    dataSorting = [],
    pagination,
    overrideHeader,
    onUpdateDataSorting,
    onUpdateDataSearch,
    className,
}: WfoTableProps<T>) => {
    const {
        tableStyle,
        headerStyle,
        bodyLoadingStyle,
        cellStyle,
        rowStyle,
        setWidth,
    } = useWithOrchestratorTheme(getWfoTableStyles);
    const tableHeadersEntries: Array<
        [
            string,
            (
                | WfoTableControlColumnConfigItem<T>
                | WfoTableDataColumnConfigItem<T, keyof T>
            ),
        ]
    > = Object.entries(columnConfig);

    return (
        <>
            <div css={{ overflowX: 'auto' }}>
                <table className={className} css={tableStyle}>
                    {overrideHeader ? (
                        overrideHeader(tableHeadersEntries)
                    ) : (
                        <thead css={headerStyle}>
                            <tr css={rowStyle}>
                                {tableHeadersEntries.map(
                                    ([key, columnConfig]) => {
                                        const dataSortingConfiguration =
                                            dataSorting.find(
                                                (dataSorting) =>
                                                    dataSorting.field === key,
                                            );

                                        if (
                                            columnConfig.columnType ===
                                            ColumnType.DATA
                                        ) {
                                            return (
                                                <th
                                                    key={key}
                                                    css={[
                                                        cellStyle,
                                                        // remove this line to always have the headers fully readable
                                                        setWidth(
                                                            columnConfig.width,
                                                        ),
                                                    ]}
                                                >
                                                    <WfoTableHeaderCell
                                                        fieldName={key}
                                                        sortOrder={
                                                            dataSortingConfiguration?.sortOrder
                                                        }
                                                        onSetSortOrder={(
                                                            updatedSortOrder,
                                                        ) =>
                                                            onUpdateDataSorting?.(
                                                                {
                                                                    // Currently there is not a good way to tell Typescript that in some cases
                                                                    // key is of type "keyof T"
                                                                    field: key as keyof T,
                                                                    sortOrder:
                                                                        updatedSortOrder,
                                                                },
                                                            )
                                                        }
                                                        onSearch={(
                                                            searchText,
                                                        ) =>
                                                            onUpdateDataSearch?.(
                                                                {
                                                                    field: key as keyof T,
                                                                    searchText,
                                                                },
                                                            )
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
                                                css={[
                                                    cellStyle,
                                                    setWidth(
                                                        columnConfig.width,
                                                    ),
                                                ]}
                                            >
                                                {columnConfig.label?.toString() ||
                                                    ''}
                                            </th>
                                        );
                                    },
                                )}
                            </tr>
                        </thead>
                    )}
                    <tbody css={isLoading && bodyLoadingStyle}>
                        {data.map((row, index) => (
                            <tr key={index} css={rowStyle}>
                                {tableHeadersEntries.map(
                                    ([key, columnConfig]) => {
                                        if (
                                            columnConfig.columnType ===
                                            ColumnType.CONTROL
                                        ) {
                                            return (
                                                <td
                                                    key={key}
                                                    css={[
                                                        cellStyle,
                                                        setWidth(
                                                            columnConfig.width,
                                                        ),
                                                    ]}
                                                >
                                                    {columnConfig.renderControl(
                                                        row,
                                                    )}
                                                </td>
                                            );
                                        }

                                        // Currently there is not a good way to tell Typescript that in some cases
                                        // key is of type "keyof T"
                                        const result = row[key as keyof T];
                                        return (
                                            <td
                                                key={key}
                                                css={[
                                                    cellStyle,
                                                    setWidth(
                                                        columnConfig.width,
                                                    ),
                                                ]}
                                            >
                                                {result?.toString()}
                                            </td>
                                        );
                                    },
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {pagination && (
                <>
                    <EuiSpacer size="xs" />
                    <EuiTablePagination
                        pageCount={Math.ceil(
                            pagination.totalItemCount / pagination.pageSize,
                        )}
                        activePage={pagination.pageIndex}
                        itemsPerPage={pagination.pageSize}
                        itemsPerPageOptions={
                            pagination.pageSizeOptions ?? DEFAULT_PAGE_SIZES
                        }
                        onChangePage={pagination.onChangePage}
                        onChangeItemsPerPage={pagination.onChangeItemsPerPage}
                    />
                </>
            )}
        </>
    );
};
