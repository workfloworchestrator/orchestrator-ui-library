import React from 'react';

import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { WfoTable, WfoTableProps, getWfoTableStyles } from '@/components';
import { useGroupedTableConfig } from '@/components/WfoTable/WfoGroupedTable/useGroupedTableConfig';

// Todo:
// DONE - Groupnames bold text
// DONE - Groupnames are now just the keys, need to be add a label prop -- keys can contain caps and spaces

export type GroupType = {
    groupName: string;
};

export type GroupedData<T> = {
    [Key: string]: T[] | GroupedData<T>;
};

export type WfoGroupedTableProps<T extends object> = Pick<
    WfoTableProps<T>,
    'columnConfig' | 'isLoading' | 'className'
> & {
    data: GroupedData<T>;
    groupNameLabel: string;
};

// Todo: The current component is meant for only one type of data. Consider introducing a WfoNestedTable
//  component that allows custom components in the expanded row.
// "data" prop is key+value
// Value is either:
// - an array of T
// - an object with key+value (this could have a recursive shape)
// Flow in component:
// Determine the type of value (array or object)
// - if array, render WfoTableHeaderRow + WfoTableDataRows
// - if object, render WfoGroupedTable (recursive) -- the "value" would fit in the data prop and columnConfig can be
//   passed through without adjustment
export const WfoGroupedTable = <T extends object>({
    data,
    columnConfig,
    groupNameLabel,
    isLoading,
    className,
}: WfoGroupedTableProps<T>) => {
    const { headerStyle, rowStyle, cellStyle } =
        useWithOrchestratorTheme(getWfoTableStyles);

    const {
        groups,
        groupColumnConfig,
        numberOfColumnsInnerTable,
        uniqueRowIdToExpandedRowMap,
        updateExpandedRows,
    } = useGroupedTableConfig({
        data,
        groupNameLabel,
        columnConfig,
        nestingLevel: 0,
    });

    return (
        <WfoTable
            className={className}
            data={groups}
            columnConfig={groupColumnConfig}
            isLoading={isLoading}
            overrideHeader={() => (
                <thead css={headerStyle}>
                    <tr css={rowStyle}>
                        <th colSpan={numberOfColumnsInnerTable} css={cellStyle}>
                            {groupNameLabel}
                        </th>
                    </tr>
                </thead>
            )}
            rowExpandingConfiguration={{
                uniqueRowId: 'groupName',
                uniqueRowIdToExpandedRowMap,
            }}
            onRowClick={(row) => updateExpandedRows(row.groupName)}
        />
    );
};
