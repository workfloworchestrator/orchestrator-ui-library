import React, { ReactNode } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonIcon } from '@elastic/eui';
import {
    WfoBasicTable,
    WfoBasicTableColumns,
    WfoBasicTableColumnsWithControlColumns,
    WfoBasicTableProps,
    WfoTableControlColumnConfig,
    getWfoBasicTableStyles,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ExpandedRowParams } from '@/types';
import { getObjectKeys } from '@/utils/getObjectKeys';

import { useExpandedRowMap } from './useExpandedRowMap';

export type WfoGroupedTableProps<T extends object> = Omit<
    WfoBasicTableProps<T>,
    | 'isExpandable'
    | 'itemIdToExpandedRowMap'
    | 'itemId'
    | 'customTableStyle'
    | 'data'
> & {
    data: Record<string, T[]>;
    groupNameLabel: string;
    columns:
        | WfoBasicTableColumnsWithControlColumns<T>
        | WfoBasicTableColumns<T>;
    renderExpandedRow: (params: ExpandedRowParams<T>) => ReactNode;
};

export type GroupType = {
    groupName: string;
};

// Todo: This component should be removed before a PR
export const WfoGroupedTable = <T extends object>({
    data,
    groupNameLabel,
    columns,
    renderExpandedRow,
}: WfoGroupedTableProps<T>) => {
    const { expandableTableStyle, dropDownTableStyle } =
        useWithOrchestratorTheme(getWfoBasicTableStyles);
    const t = useTranslations('wfoComponents');

    const { itemIdToExpandedRowMap, updateExpandedRowMap } = useExpandedRowMap({
        data,
        columns,
        customTableStyle: dropDownTableStyle,
        renderExpandedRow,
    });

    const groups: GroupType[] = getObjectKeys(data).map((key) => ({
        groupName: key,
    }));
    const expandButtonColumn: WfoTableControlColumnConfig<GroupType> = {
        expandButton: {
            field: 'expandButton',
            width: '60px',
            render: (_, { groupName }) => {
                const isExpanded = itemIdToExpandedRowMap[groupName];
                return data[groupName].length > 0 ? (
                    <EuiButtonIcon
                        onClick={() => updateExpandedRowMap(groupName)}
                        aria-label={isExpanded ? t('collapse') : t('expand')}
                        iconType={isExpanded ? 'arrowDown' : 'arrowRight'}
                    />
                ) : (
                    <EuiButtonIcon disabled iconType="arrowRight" />
                );
            },
        },
    };
    const groupNameColumn: WfoBasicTableColumns<GroupType> = {
        groupName: {
            field: 'groupName',
            name: groupNameLabel,
            filterable: false,
            sortable: false,
        },
    };

    return (
        <WfoBasicTable
            data={groups}
            columns={{ ...expandButtonColumn, ...groupNameColumn }}
            isExpandable={true}
            itemIdToExpandedRowMap={itemIdToExpandedRowMap}
            itemId={groupNameColumn.groupName.field}
            customTableStyle={expandableTableStyle}
        />
    );
};
