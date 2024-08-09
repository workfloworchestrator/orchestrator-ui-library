import React, { ReactNode, useEffect, useRef, useState } from 'react';

import { ColumnType, WfoTableColumnConfig } from '@/components';
import { WfoExpandableRow } from '@/components/WfoTable/WfoGroupedTable/WfoExpandableRow';
import { WfoExpandedGroupRow } from '@/components/WfoTable/WfoGroupedTable/WfoExpandedGroupRow';
import {
    GroupType,
    WfoGroupedTableProps,
} from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTable';
import { WfoGroupedTableGroupsRef } from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTableGroups';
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
    const [isExpanding, setIsExpanding] = useState(false);

    // Group references of EXPANDED rows
    const groupReferences = useRef(new Map<string, WfoGroupedTableGroupsRef>());

    // While expanding all rows
    useEffect(() => {
        if (isExpanding) {
            groupReferences.current.forEach((ref) => {
                ref.expandAllRows();
            });
            setIsExpanding(false);
        }
    }, [isExpanding]);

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
                        updateExpandedRows={toggleExpandedRow}
                        hasData={numberOfRows > 0}
                        numberOfRowsInGroup={numberOfRows}
                    />
                );
            },
        },
    };

    const getReferenceCallbackForRow = (groupName: string) => {
        return (ref: WfoGroupedTableGroupsRef | null) => {
            if (ref) {
                groupReferences.current.set(groupName, ref);
            } else if (groupName && groupReferences.current.has(groupName)) {
                groupReferences.current.delete(groupName);
            }
        };
    };

    const uniqueRowIdToExpandedRowMap = expandedRowIds.reduce<
        Record<string, ReactNode>
    >((accumulator, groupName) => {
        const groupData = data[groupName];

        accumulator[groupName] = (
            <WfoExpandedGroupRow
                ref={getReferenceCallbackForRow(groupName)}
                data={groupData}
                columnConfig={columnConfig}
                groupNameLabel={groupNameLabel}
                nestingLevel={nestingLevel + 1}
            />
        );

        return accumulator;
    }, {});

    const toggleExpandedRow = (groupName: string) => {
        const groupData = data[groupName];
        const groupHasData = Array.isArray(groupData)
            ? groupData.length > 0
            : Object.keys(groupData).length > 0;

        if (groupHasData) {
            setExpandedRowIds((prevState) => {
                if (prevState.includes(groupName)) {
                    // Collapse group
                    return prevState.filter((value) => value !== groupName);
                }

                // Expand group
                return [...prevState, groupName];
            });
        }
    };

    const expandAllRows = () => {
        setExpandedRowIds(() => groups.map(({ groupName }) => groupName));
        setIsExpanding(true);
    };

    const collapseAllRows = () => {
        setExpandedRowIds([]);
    };

    return {
        groups,
        numberOfColumnsInnerTable,
        groupColumnConfig,
        uniqueRowIdToExpandedRowMap,
        toggleExpandedRow,
        expandAllRows,
        collapseAllRows,
    };
};
