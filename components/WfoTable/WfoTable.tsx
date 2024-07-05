import React, { CSSProperties, ReactNode } from 'react';

import { useTranslations } from 'next-intl';

import { EuiSpacer, EuiTablePagination, useEuiScrollBar } from '@elastic/eui';
import {
    DEFAULT_PAGE_SIZES,
    type TableColumnKeys,
    type WfoDataSearch,
    WfoDataSorting,
    WfoTableHeaderCell,
    toObjectWithSortedKeys,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoTableDataRows } from '@/components/WfoTable/WfoTableDataRows';

import { getWfoTableStyles } from './styles';

// Todo list:
// DONE -- Make it possible to override styles
// DONE -- Make it possible to override header
// DONE -- Add loading indicator
// DONE -- Add non-data columns
// DONE -- Add custom rendering
// DONE -- Add sorting (onSort and ARRAY of current set sorting)
// DONE -- Add filtering (onFilter and ARRAY of current set filters)
// DONE -- Add pagination
// DONE -- Hide columns
// DONE -- Rearrange columns with an array
// DONE -- Expandable rows
// DONE -- No data message
// DONE -- Add hoverstate for rows
// DONE -- Nice to have: onRowClick
// -- Add isSortable and isFilterable props to column config (data columns only)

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

type CommonTableColumnConfigItemProps = {
    numberOfColumnsToSpan?: number;
    width?: CSSProperties['width'];
};

export type WfoTableDataColumnConfigItem<
    T extends object,
    Property extends keyof T,
> = CommonTableColumnConfigItemProps & {
    columnType: ColumnType.DATA;
    label: string;
    renderData?: (cellValue: T[Property], row: T) => ReactNode;
};

export type WfoTableControlColumnConfigItem<T extends object> =
    CommonTableColumnConfigItemProps & {
        columnType: ColumnType.CONTROL;
        label?: string;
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
    hiddenColumns?: TableColumnKeys<T>;
    columnOrder?: TableColumnKeys<T>;
    isLoading?: boolean;
    dataSorting?: WfoDataSorting<T>[];
    rowExpandingConfiguration?: {
        uniqueRowId: keyof WfoTableColumnConfig<T>;
        uniqueRowIdToExpandedRowMap: Record<string, ReactNode>;
    };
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
    onRowClick?: (row: T) => void;
    onUpdateDataSorting?: (updatedDataSorting: WfoDataSorting<T>) => void;
    onUpdateDataSearch?: (updatedDataSearch: WfoDataSearch<T>) => void;
    className?: string;
};

export const WfoTable = <T extends object>({
    data,
    columnConfig,
    hiddenColumns = [],
    columnOrder = [],
    isLoading = false,
    dataSorting = [],
    rowExpandingConfiguration,
    pagination,
    overrideHeader,
    onUpdateDataSorting,
    onUpdateDataSearch,
    onRowClick,
    className,
}: WfoTableProps<T>) => {
    const {
        tableContainerStyle,
        tableStyle,
        headerStyle,
        bodyLoadingStyle,
        cellStyle,
        rowStyle,
        emptyTableMessageStyle,
        setWidth,
    } = useWithOrchestratorTheme(getWfoTableStyles);
    const t = useTranslations('common');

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
            <div css={[tableContainerStyle, useEuiScrollBar()]}>
                <table className={className} css={tableStyle}>
                    {overrideHeader ? (
                        overrideHeader(visibleColumns)
                    ) : (
                        <thead css={headerStyle}>
                            <tr css={rowStyle}>
                                {visibleColumns.map(([key, columnConfig]) => {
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
                                                colSpan={
                                                    columnConfig.numberOfColumnsToSpan
                                                }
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
                                                        onUpdateDataSorting?.({
                                                            // Currently there is not a good way to tell Typescript that in some cases
                                                            // key is of type "keyof T"
                                                            field: key as keyof T,
                                                            sortOrder:
                                                                updatedSortOrder,
                                                        })
                                                    }
                                                    onSearch={(searchText) =>
                                                        onUpdateDataSearch?.({
                                                            field: key as keyof T,
                                                            searchText,
                                                        })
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
                                            colSpan={
                                                columnConfig.numberOfColumnsToSpan
                                            }
                                            css={[
                                                cellStyle,
                                                setWidth(columnConfig.width),
                                            ]}
                                        >
                                            {columnConfig.label?.toString() ||
                                                ''}
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                    )}
                    {data.length === 0 ? (
                        <tbody css={isLoading && bodyLoadingStyle}>
                            <tr css={rowStyle}>
                                <td
                                    colSpan={visibleColumns.length}
                                    css={[cellStyle, emptyTableMessageStyle]}
                                >
                                    {isLoading
                                        ? t('loading')
                                        : t('noItemsFound')}
                                </td>
                            </tr>
                        </tbody>
                    ) : (
                        <tbody css={isLoading && bodyLoadingStyle}>
                            <WfoTableDataRows
                                data={data}
                                columnConfig={columnConfig}
                                hiddenColumns={hiddenColumns}
                                columnOrder={columnOrder}
                                rowExpandingConfiguration={
                                    rowExpandingConfiguration
                                }
                                onRowClick={onRowClick}
                            />
                        </tbody>
                    )}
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
