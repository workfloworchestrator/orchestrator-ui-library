import React, { ReactNode, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonIcon, EuiText } from '@elastic/eui';
import {
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ColumnType,
    WfoTable,
    WfoTableColumnConfig,
    WfoTableProps,
    getWfoTableStyles,
} from '@/components';
import { WfoGroupedTableRows } from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTableRows';
import { getWfoGroupedTableStyles } from '@/components/WfoTable/WfoGroupedTable/styles';
import { WfoTableDataRows } from '@/components/WfoTable/WfoTableDataRows';
import { WfoTableHeaderRow } from '@/components/WfoTable/WfoTableHeaderRow';
import { getObjectKeys } from '@/utils/getObjectKeys';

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
    className,
}: WfoGroupedTableProps<T>) => {
    const { theme } = useOrchestratorTheme();
    const { headerStyle, rowStyle, expandedRowStyle, cellStyle } =
        useWithOrchestratorTheme(getWfoTableStyles);
    const { innerTableHeaderStyle } = useWithOrchestratorTheme(
        getWfoGroupedTableStyles,
    );

    const t = useTranslations('wfoComponents');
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

                const hasData = numberOfRows > 0;

                return (
                    <div css={{ display: 'flex', alignItems: 'center' }}>
                        <EuiButtonIcon
                            disabled={!hasData}
                            aria-label={
                                isExpanded ? t('collapse') : t('expand')
                            }
                            iconType={
                                hasData && isExpanded
                                    ? 'arrowDown'
                                    : 'arrowRight'
                            }
                            onClick={(
                                event: React.MouseEvent<HTMLButtonElement>,
                            ) => {
                                updateExpandedRows(groupName);
                                event.stopPropagation();
                            }}
                        />

                        <EuiText
                            size="s"
                            css={{
                                marginLeft: '12px',
                                fontWeight: theme.font.weight.medium,
                            }}
                        >{`${groupName} (${numberOfRows})`}</EuiText>
                    </div>
                );
            },
        },
    };

    const uniqueRowIdToExpandedRowMap = expandedRowIds.reduce<
        Record<string, ReactNode>
    >((accumulator, groupName) => {
        const groupData = data[groupName];

        if (Array.isArray(groupData)) {
            accumulator[groupName] = (
                <>
                    <WfoTableHeaderRow
                        css={innerTableHeaderStyle}
                        columnConfig={columnConfig}
                    />
                    <WfoTableDataRows
                        css={expandedRowStyle}
                        data={groupData}
                        columnConfig={columnConfig}
                    />
                </>
            );
        } else {
            accumulator[groupName] = (
                <WfoGroupedTableRows
                    data={groupData}
                    columnConfig={columnConfig}
                    groupNameLabel={groupNameLabel}
                />
            );
        }

        return accumulator;
    }, {});

    return (
        <WfoTable
            className={className}
            data={groups}
            columnConfig={groupColumnConfig}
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
