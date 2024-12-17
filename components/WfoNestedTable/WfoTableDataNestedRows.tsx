import React from 'react';

import {
    WfoTableDataRows,
    WfoTableDataRowsProps,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getWfoNestedTableStyles } from '@/components/WfoNestedTable/styles';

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
    const { getTableDataNestedRowsStyle } = useWithOrchestratorTheme(
        getWfoNestedTableStyles,
    );
    const { uniqueRowIdToExpandedRowMap, innerTableColumnConfig } =
        useNestedRows({
            data,
            columnConfig,
            uniqueRowId,
            getNestedRows,
            nestingLevel,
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
            css={getTableDataNestedRowsStyle(nestingLevel)}
        />
    );
};
