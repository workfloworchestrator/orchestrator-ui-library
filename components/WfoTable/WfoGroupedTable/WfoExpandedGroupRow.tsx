import React from 'react';

import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getWfoTableStyles } from '@/components';
import { GroupedData } from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTable';
import {
    WfoGroupedTableGroups,
    WfoGroupedTableGroupsProps,
} from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTableGroups';
import { getWfoGroupedTableStyles } from '@/components/WfoTable/WfoGroupedTable/styles';
import { WfoTableDataRows } from '@/components/WfoTable/WfoTableDataRows';
import { WfoTableHeaderRow } from '@/components/WfoTable/WfoTableHeaderRow';

export type WfoExpandedGroupRowProps<T extends object> = Pick<
    WfoGroupedTableGroupsProps<T>,
    'columnConfig' | 'nestingLevel' | 'groupNameLabel'
> & {
    data: GroupedData<T> | T[];
};

export const WfoExpandedGroupRow = <T extends object>({
    data,
    columnConfig,
    nestingLevel = 1,
    groupNameLabel,
}: WfoExpandedGroupRowProps<T>) => {
    const { expandedRowStyle } = useWithOrchestratorTheme(getWfoTableStyles);
    const { innerTableHeaderStyle, getNestingStyle } = useWithOrchestratorTheme(
        getWfoGroupedTableStyles,
    );

    if (Array.isArray(data)) {
        return (
            <>
                <WfoTableHeaderRow
                    css={[innerTableHeaderStyle, getNestingStyle(nestingLevel)]}
                    columnConfig={columnConfig}
                />
                <WfoTableDataRows
                    css={[expandedRowStyle, getNestingStyle(nestingLevel)]}
                    data={data}
                    columnConfig={columnConfig}
                />
            </>
        );
    }

    return (
        <WfoGroupedTableGroups
            data={data}
            columnConfig={columnConfig}
            groupNameLabel={groupNameLabel}
            nestingLevel={nestingLevel}
        />
    );
};
