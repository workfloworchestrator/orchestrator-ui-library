import React from 'react';

import { EuiButton, EuiSpacer } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { WfoTable, WfoTableProps, getWfoTableStyles } from '@/components';
import { useGroupedTableConfig } from '@/components/WfoTable/WfoGroupedTable/useGroupedTableConfig';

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
        toggleExpandedRow,
        expandAllRows,
        collapseAllRows,
    } = useGroupedTableConfig({
        data,
        groupNameLabel,
        columnConfig,
    });

    return (
        <>
            <EuiButton onClick={() => expandAllRows()}>Expand ALL</EuiButton>
            <EuiButton onClick={() => collapseAllRows()}>
                Collapse ALL
            </EuiButton>
            <EuiSpacer />

            <WfoTable
                className={className}
                data={groups}
                columnConfig={groupColumnConfig}
                isLoading={isLoading}
                overrideHeader={() => (
                    <thead css={headerStyle}>
                        <tr css={rowStyle}>
                            <th
                                colSpan={numberOfColumnsInnerTable}
                                css={cellStyle}
                            >
                                {groupNameLabel}
                            </th>
                        </tr>
                    </thead>
                )}
                rowExpandingConfiguration={{
                    uniqueRowId: 'groupName',
                    uniqueRowIdToExpandedRowMap,
                }}
                onRowClick={(row) => toggleExpandedRow(row.groupName)}
            />
        </>
    );
};
