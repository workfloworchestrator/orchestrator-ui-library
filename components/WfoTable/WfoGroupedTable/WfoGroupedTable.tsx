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

// Todo: Columns of the inner tables are not aligned
// try to get a bunch of tr's as inner table instead of a whole new table

export const WfoGroupedTable = <T extends object>({
    data,
    columnConfig,
    groupNameLabel,
}: WfoGroupedTableProps<T>) => {
    const { headerStyle, rowStyle, expandedRowStyle, cellStyle } =
        useWithOrchestratorTheme(getWfoTableStyles);
    const t = useTranslations('wfoComponents');
    const [uniqueRowIdToExpandedRowMap, setUniqueRowIdToExpandedRowMap] =
        useState<Record<string, ReactNode>>({});

    const updateExpandedRowMap = (groupName: string) => {
        if (groupName in uniqueRowIdToExpandedRowMap) {
            setUniqueRowIdToExpandedRowMap((prevState) => {
                const temp = { ...prevState };
                delete temp[groupName];
                return temp;
            });
        } else {
            setUniqueRowIdToExpandedRowMap((prevState) => {
                // Todo: should not put html in the state, when data changes this does not get updated
                return {
                    ...prevState,
                    [groupName]: (
                        <WfoTableRows
                            css={expandedRowStyle}
                            data={data[groupName]}
                            columnConfig={columnConfig}
                        />
                    ),
                };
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
            renderControl: (row) => {
                const isExpanded = true;
                const hasData = true;

                return (
                    <div css={{ display: 'flex', alignItems: 'center' }}>
                        {hasData ? (
                            <EuiButtonIcon
                                onClick={() =>
                                    updateExpandedRowMap(row.groupName)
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
