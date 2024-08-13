import React, { Ref, useImperativeHandle } from 'react';

import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getWfoGroupedTableStyles, getWfoTableStyles } from '@/components';
import { WfoGroupedTableProps } from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTable';
import { useGroupedTableConfig } from '@/components/WfoTable/WfoGroupedTable/useGroupedTableConfig';
import { WfoTableDataRows } from '@/components/WfoTable/WfoTableDataRows';

export type WfoGroupedTableGroupsRef = {
    expandAllRows: () => void;
    collapseAllRows: () => void;
};

export type WfoGroupedTableGroupsProps<T extends object> = Pick<
    WfoGroupedTableProps<T>,
    'columnConfig' | 'data' | 'groupNameLabel'
> & {
    nestingLevel?: number;
    onExpandRowChange: (isAllExpanded: boolean) => void;
};

export const WfoGroupedTableGroups = React.forwardRef(
    <T extends object>(
        {
            data,
            groupNameLabel,
            columnConfig,
            nestingLevel = 1,
            onExpandRowChange,
        }: WfoGroupedTableGroupsProps<T>,
        reference: Ref<WfoGroupedTableGroupsRef>,
    ) => {
        const { expandedRowStyle } =
            useWithOrchestratorTheme(getWfoTableStyles);
        const { getNestingStyle } = useWithOrchestratorTheme(
            getWfoGroupedTableStyles,
        );

        const {
            groups,
            groupColumnConfig,
            uniqueRowIdToExpandedRowMap,
            toggleExpandedRow,
            collapseAllRows,
            expandAllRows,
        } = useGroupedTableConfig({
            data,
            groupNameLabel,
            columnConfig,
            nestingLevel,
            notifyParent: onExpandRowChange,
        });

        useImperativeHandle(reference, () => ({
            expandAllRows: () => {
                expandAllRows();
            },
            collapseAllRows: () => {
                // Todo might not be needed
                collapseAllRows();
            },
        }));

        return (
            <WfoTableDataRows
                css={[expandedRowStyle, getNestingStyle(nestingLevel)]}
                data={groups}
                columnConfig={groupColumnConfig}
                onRowClick={(row) => toggleExpandedRow(row.groupName)}
                rowExpandingConfiguration={{
                    uniqueRowId: 'groupName',
                    uniqueRowIdToExpandedRowMap,
                }}
            />
        );
    },
);
WfoGroupedTableGroups.displayName = 'WfoGroupedTableGroups2';
