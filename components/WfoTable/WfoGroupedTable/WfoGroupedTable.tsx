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
import { WfoTableRows } from '@/components/WfoTable/WfoTableRows';
import { getObjectKeys } from '@/utils/getObjectKeys';

export type GroupType = {
    groupName: string;
};

export type WfoGroupedTableProps<T extends object> = Pick<
    WfoTableProps<T>,
    'columnConfig'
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
    const t = useTranslations('wfoComponents');
    const [expandedRows, setExpandedRows] = useState<string[]>([]);

    const updateExpandedRows = (groupName: string) => {
        setExpandedRows((prevState) => {
            if (prevState.includes(groupName)) {
                return prevState.filter((value) => value !== groupName);
            } else {
                return [...prevState, groupName];
            }
        });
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
            renderControl: (row) => {
                const isExpanded = true;
                const hasData = true;

                return (
                    <div css={{ display: 'flex', alignItems: 'center' }}>
                        {hasData ? (
                            <EuiButtonIcon
                                onClick={() =>
                                    updateExpandedRows(row.groupName)
                                }
                                aria-label={
                                    isExpanded ? t('collapse') : t('expand')
                                }
                                iconType={
                                    isExpanded ? 'arrowDown' : 'arrowRight'
                                }
                            />
                        ) : (
                            <EuiButtonIcon disabled iconType="arrowRight" />
                        )}
                        <div css={{ marginLeft: '12px' }}>{row.groupName}</div>
                    </div>
                );
            },
        },
    };

    const uniqueRowIdToExpandedRowMap = expandedRows.reduce<
        Record<string, ReactNode>
    >((accumulator, groupName) => {
        accumulator[groupName] = (
            <WfoTableRows
                css={expandedRowStyle}
                data={data[groupName]}
                columnConfig={columnConfig}
            />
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
                            Test
                        </th>
                    </tr>
                </thead>
            )}
            rowExpandingConfiguration={{
                uniqueRowId: 'groupName',
                uniqueRowIdToExpandedRowMap,
            }}
        />
    );
};
