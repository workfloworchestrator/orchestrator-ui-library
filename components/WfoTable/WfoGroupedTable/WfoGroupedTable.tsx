import React, { ReactNode, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonIcon } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import {
    ColumnType,
    WfoTable,
    WfoTableColumnConfig,
    WfoTableProps,
    getWfoTableStyles,
} from '@/components';
import { getWfoGroupedTableStyles } from '@/components/WfoTable/WfoGroupedTable/styles';
import { WfoTableDataRows } from '@/components/WfoTable/WfoTableDataRows';
import { WfoTableHeaderRow } from '@/components/WfoTable/WfoTableHeaderRow';
import { getObjectKeys } from '@/utils/getObjectKeys';

export type GroupType = {
    groupName: string;
};

export type WfoGroupedTableProps<T extends object> = Pick<
    WfoTableProps<T>,
    'columnConfig' | 'isLoading'
> & {
    data: Record<string, T[]>;
    groupNameLabel: string;
};

export const WfoGroupedTable = <T extends object>({
    data,
    columnConfig,
    groupNameLabel,
}: WfoGroupedTableProps<T>) => {
    const { headerStyle, rowStyle, expandedRowStyle, cellStyle } =
        useWithOrchestratorTheme(getWfoTableStyles);
    const { innerTableHeaderStyle } = useWithOrchestratorTheme(
        getWfoGroupedTableStyles,
    );

    const t = useTranslations('wfoComponents');
    const [expandedRowIds, setExpandedRowIds] = useState<string[]>([]);

    const updateExpandedRows = (groupName: string) => {
        const groupHasData = data[groupName].length > 0;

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
        groupName: key,
    }));
    const numberOfColumnsInnerTable = Object.keys(columnConfig).length;

    const groupColumnConfig: WfoTableColumnConfig<GroupType> = {
        groupName: {
            columnType: ColumnType.CONTROL,
            label: groupNameLabel,
            numberOfColumnsToSpan: numberOfColumnsInnerTable,
            renderControl: ({ groupName }) => {
                const isExpanded = expandedRowIds.includes(groupName);
                const numberOfRows = data[groupName].length;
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
        accumulator[groupName] = (
            <>
                <WfoTableHeaderRow
                    css={innerTableHeaderStyle}
                    columnConfig={columnConfig}
                />
                <WfoTableDataRows
                    css={expandedRowStyle}
                    data={data[groupName]}
                    columnConfig={columnConfig}
                />
            </>
        );
        return accumulator;
    }, {});

    return (
        <WfoTable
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
