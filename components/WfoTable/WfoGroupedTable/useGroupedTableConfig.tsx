import React, { ReactNode, useState } from 'react';

import { ColumnType, WfoTableColumnConfig } from '@/components';
import { WfoExpandableRow } from '@/components/WfoTable/WfoGroupedTable/WfoExpandableRow';
import { WfoExpandedGroupRow } from '@/components/WfoTable/WfoGroupedTable/WfoExpandedGroupRow';
import {
    GroupType,
    WfoGroupedTableProps,
} from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTable';
import { getObjectKeys } from '@/utils/getObjectKeys';

export type UseGroupedTableConfigProps<T extends object> = Pick<
    WfoGroupedTableProps<T>,
    'columnConfig' | 'data' | 'groupNameLabel'
> & {
    nestingLevel?: number;
};

export const useGroupedTableConfig = <T extends object>({
    data,
    columnConfig,
    groupNameLabel,
    nestingLevel = 0,
}: UseGroupedTableConfigProps<T>) => {
    const [expandedRowIds, setExpandedRowIds] = useState<string[]>([]);

    const updateExpandedRows = (groupName: string) => {
        const groupData = data[groupName];
        const groupHasData = Array.isArray(groupData)
            ? groupData.length > 0
            : Object.keys(groupData).length > 0;

        if (groupHasData) {
            setExpandedRowIds((prevState) => {
                if (prevState.includes(groupName)) {
                    return prevState.filter((value) => value !== groupName);
                }

                return [...prevState, groupName];
            });
        }
    };

    const groups: GroupType[] = getObjectKeys(data).map((key) => ({
        groupName: key.toString(),
    }));
    const numberOfColumnsInnerTable = Object.keys(columnConfig).length;

    const groupColumnConfig: WfoTableColumnConfig<GroupType> = {
        groupName: {
            columnType: ColumnType.CONTROL,
            label: groupNameLabel,
            numberOfColumnsToSpan: numberOfColumnsInnerTable,
            renderControl: ({ groupName }) => {
                const isExpanded = expandedRowIds.includes(groupName);

                const groupData = data[groupName];
                const numberOfRows = Array.isArray(groupData)
                    ? groupData.length
                    : Object.keys(groupData).length;

                return (
                    <WfoExpandableRow
                        groupName={groupName}
                        isExpanded={isExpanded}
                        updateExpandedRows={updateExpandedRows}
                        hasData={numberOfRows > 0}
                        numberOfRowsInGroup={numberOfRows}
                    />
                );
            },
        },
    };

    const uniqueRowIdToExpandedRowMap = expandedRowIds.reduce<
        Record<string, ReactNode>
    >((accumulator, groupName) => {
        const groupData = data[groupName];

        accumulator[groupName] = (
            <WfoExpandedGroupRow
                data={groupData}
                columnConfig={columnConfig}
                groupNameLabel={groupNameLabel}
                nestingLevel={nestingLevel + 1}
            />
        );

        return accumulator;
    }, {});

    return {
        groups,
        numberOfColumnsInnerTable,
        groupColumnConfig,
        uniqueRowIdToExpandedRowMap,
        updateExpandedRows,
    };
};
