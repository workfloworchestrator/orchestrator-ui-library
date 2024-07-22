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
    const { innerTableHeaderStyle } = useWithOrchestratorTheme(
        getWfoGroupedTableStyles,
    );

    if (Array.isArray(data)) {
        return (
            <>
                <WfoTableHeaderRow
                    css={[
                        {
                            'th:first-child > *:first-child': {
                                marginLeft: `${nestingLevel * (24 + 12)}px`,
                            },
                        },
                        innerTableHeaderStyle,
                    ]}
                    columnConfig={columnConfig}
                />
                {/* Todo: handle these magic values below
                    24px is the width of the icon
                    12px is the margin between the icon and the Text
                */}
                <WfoTableDataRows
                    css={[
                        {
                            'td:first-child > *:first-child': {
                                marginLeft: `${nestingLevel * (24 + 12)}px`,
                            },
                        },
                        expandedRowStyle,
                    ]}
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
