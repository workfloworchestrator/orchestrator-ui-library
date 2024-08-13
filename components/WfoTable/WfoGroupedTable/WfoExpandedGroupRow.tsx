import React, { Ref } from 'react';

import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getWfoTableStyles } from '@/components';
import { GroupedData } from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTable';
import {
    WfoGroupedTableGroups,
    WfoGroupedTableGroupsProps,
    WfoGroupedTableGroupsRef,
} from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTableGroups';
import { getWfoGroupedTableStyles } from '@/components/WfoTable/WfoGroupedTable/styles';
import { WfoTableDataRows } from '@/components/WfoTable/WfoTableDataRows';
import { WfoTableHeaderRow } from '@/components/WfoTable/WfoTableHeaderRow';

export type WfoExpandedGroupRowProps<T extends object> = Pick<
    WfoGroupedTableGroupsProps<T>,
    'columnConfig' | 'nestingLevel' | 'groupNameLabel'
> & {
    data: GroupedData<T> | T[];
    onExpandRowChange: (isAllExpanded: boolean) => void;
};

export const WfoExpandedGroupRow = React.forwardRef(
    <T extends object>(
        {
            data,
            columnConfig,
            nestingLevel = 1,
            groupNameLabel,
            onExpandRowChange,
        }: WfoExpandedGroupRowProps<T>,
        reference: Ref<WfoGroupedTableGroupsRef>,
    ) => {
        const { expandedRowStyle } =
            useWithOrchestratorTheme(getWfoTableStyles);
        const { innerTableHeaderStyle, getNestingStyle } =
            useWithOrchestratorTheme(getWfoGroupedTableStyles);

        if (Array.isArray(data)) {
            return (
                <>
                    <WfoTableHeaderRow
                        css={[
                            innerTableHeaderStyle,
                            getNestingStyle(nestingLevel),
                        ]}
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
                ref={reference}
                data={data}
                columnConfig={columnConfig}
                groupNameLabel={groupNameLabel}
                nestingLevel={nestingLevel}
                onExpandRowChange={onExpandRowChange}
            />
        );
    },
);
WfoExpandedGroupRow.displayName = 'WfoExpandedGroupRow';
