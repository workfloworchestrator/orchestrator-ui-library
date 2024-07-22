import React, { ReactNode, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonIcon } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import {
    ColumnType,
    WfoTableColumnConfig,
    getWfoTableStyles,
} from '@/components';
import {
    GroupType,
    WfoGroupedTableProps,
} from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTable';
import { WfoTableDataRows } from '@/components/WfoTable/WfoTableDataRows';
import { getObjectKeys } from '@/utils/getObjectKeys';

import { WfoExpandedGroupRow } from './WfoExpandedGroupRow';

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
    const t = useTranslations('wfoComponents');

    const [expandedRowIds, setExpandedRowIds] = useState<string[]>([]);

    const updateExpandedRows = (groupName: string) => {
        const theVlaue = data[groupName];
        const groupHasData = Array.isArray(theVlaue)
            ? theVlaue.length > 0
            : Object.keys(theVlaue).length > 0;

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

                // or Object.keys(data[groupName]).length
                const theValue = data[groupName];
                const numberOfRows = Array.isArray(theValue)
                    ? theValue.length
                    : Object.keys(theValue).length;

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

                        <div
                            css={{ marginLeft: '12px' }}
                        >{`${groupName} (${numberOfRows})`}</div>
                    </div>
                );
            },
        },
    };

    const uniqueRowIdToExpandedRowMap = expandedRowIds.reduce<
        Record<string, ReactNode>
    >((accumulator, groupName) => {
        const theValue = data[groupName];

        accumulator[groupName] = (
            <WfoExpandedGroupRow
                data={theValue}
                columnConfig={columnConfig}
                groupNameLabel={groupNameLabel}
                nestingLevel={nestingLevel + 1}
            />
        );

        return accumulator;
    }, {});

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
