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
import { getWfoGroupedTableStyles } from '@/components/WfoTable/WfoGroupedTable/styles';
import { WfoTableDataRows } from '@/components/WfoTable/WfoTableDataRows';
import { WfoTableHeaderRow } from '@/components/WfoTable/WfoTableHeaderRow';
import { getObjectKeys } from '@/utils/getObjectKeys';

export type WfoGroupedTableRowsProps<T extends object> = Pick<
    WfoGroupedTableProps<T>,
    'columnConfig' | 'isLoading' | 'className' | 'data' | 'groupNameLabel'
> & {
    nestingLevel?: number;
};

export const WfoGroupedTableRows = <T extends object>({
    data,
    groupNameLabel,
    // className,
    columnConfig,
    // isLoading,
    nestingLevel = 1,
}: WfoGroupedTableRowsProps<T>) => {
    const { expandedRowStyle } = useWithOrchestratorTheme(getWfoTableStyles);
    const { innerTableHeaderStyle } = useWithOrchestratorTheme(
        getWfoGroupedTableStyles,
    );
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

        if (Array.isArray(theValue)) {
            accumulator[groupName] = (
                <>
                    <WfoTableHeaderRow
                        css={[
                            {
                                'th:first-child > *:first-child': {
                                    marginLeft: `${(nestingLevel + 1) * (24 + 12)}px`,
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
                                    marginLeft: `${(nestingLevel + 1) * (24 + 12)}px`,
                                },
                            },
                            expandedRowStyle,
                        ]}
                        data={theValue}
                        columnConfig={columnConfig}
                    />
                </>
            );
        } else {
            accumulator[groupName] = (
                <WfoGroupedTableRows
                    data={theValue}
                    columnConfig={columnConfig}
                    groupNameLabel={groupNameLabel}
                    nestingLevel={nestingLevel + 1}
                />
            );
        }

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
