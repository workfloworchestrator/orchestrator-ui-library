import React from 'react';

import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getWfoTableStyles } from '@/components';
import { WfoGroupedTableProps } from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTable';
import { useGroupedTableConfig } from '@/components/WfoTable/WfoGroupedTable/useGroupedTableConfig';
import { WfoTableDataRows } from '@/components/WfoTable/WfoTableDataRows';

export type WfoGroupedTableGroupsProps<T extends object> = Pick<
    WfoGroupedTableProps<T>,
    'columnConfig' | 'className' | 'data' | 'groupNameLabel'
> & {
    nestingLevel?: number;
};

export const WfoGroupedTableGroups = <T extends object>({
    data,
    groupNameLabel,
    // className,
    columnConfig,
    nestingLevel = 1,
}: WfoGroupedTableGroupsProps<T>) => {
    const { expandedRowStyle } = useWithOrchestratorTheme(getWfoTableStyles);

    const {
        groups,
        groupColumnConfig,
        uniqueRowIdToExpandedRowMap,
        updateExpandedRows,
    } = useGroupedTableConfig({
        data,
        groupNameLabel,
        columnConfig,
        nestingLevel,
    });

    return (
        <WfoTableDataRows
            css={[
                expandedRowStyle,
                {
                    'td > *:first-child': {
                        marginLeft: `${nestingLevel * (24 + 12)}px`,
                    },
                },
            ]}
            data={groups}
            columnConfig={groupColumnConfig}
            onRowClick={(row) => updateExpandedRows(row.groupName)}
            rowExpandingConfiguration={{
                uniqueRowId: 'groupName',
                uniqueRowIdToExpandedRowMap,
            }}
        />
    );
};
