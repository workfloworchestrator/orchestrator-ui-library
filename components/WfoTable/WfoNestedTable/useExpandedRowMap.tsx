import React, { ReactNode, useState } from 'react';

type UseExpandedRowMapProps<T extends object> = {
    renderNestedTable: (groupName: string) => React.ReactNode;
};

export const useExpandedRowMap = <T extends object>({
    renderNestedTable,
}: UseExpandedRowMapProps<T>) => {
    // This is the list of ports (groups) that are expanded
    const [expandedRowIds, setExpandedRowIds] = useState<string[]>([]);

    const toggleExpandedRow = (groupName: string, row: T) => {
        setExpandedRowIds((prevState) => {
            // Collapse group
            if (prevState.includes(groupName)) {
                return prevState.filter((value) => value !== groupName);
            }

            // Expand group
            return [...prevState, groupName];
        });
    };

    const uniqueRowIdToExpandedRowMap = expandedRowIds.reduce<
        Record<string, ReactNode>
    >((accumulator, groupName) => {
        // Todo: renderNestedTable(subscriptionId) --> means i need the whole row here
        accumulator[groupName] = renderNestedTable(groupName);

        return accumulator;
    }, {});

    return { uniqueRowIdToExpandedRowMap, toggleExpandedRow };
};
