import React, { ReactNode, useState } from 'react';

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

import { getObjectKeys } from '@/utils/getObjectKeys';

export type WfoGroupedTableProps<T extends object> = Omit<
    WfoBasicTableProps<T>,
    | 'isExpandable'
    | 'itemIdToExpandedRowMap'
    | 'itemId'
    | 'customTableStyle'
    | 'data'
    | 'columns'
> & {
    data: Record<string, T[]>;
    groupNameLabel: string;
    columns:
        | WfoBasicTableColumnsWithControlColumns<T>
        | WfoBasicTableColumns<T>;
};

export type GroupType = {
    groupName: string;
};

export const WfoGroupedTable = <T extends object>({
    data,
    groupNameLabel,
    columns,
}: WfoGroupedTableProps<T>) => {
    const { expandableTableStyle, dropDownTableStyle } =
        useWithOrchestratorTheme(getWfoBasicTableStyles);
    const t = useTranslations('wfoComponents');

    // EUI uses this Record to show expanded rows in the table. The key is the group name and the value is the component to be rendered in the expanded row
    const [itemIdToExpandedRowMap, setItemIdToExpandedRowMap] = useState<
        Record<string, ReactNode>
    >({});
    const updateExpandedRowMap = (key: string) => {
        if (itemIdToExpandedRowMap[key]) {
            const updatedItemIdToExpandedRowMap = {
                ...itemIdToExpandedRowMap,
            };
            delete updatedItemIdToExpandedRowMap[key];
            setItemIdToExpandedRowMap(updatedItemIdToExpandedRowMap);
        } else {
            setItemIdToExpandedRowMap({
                ...itemIdToExpandedRowMap,
                [key]: (
                    <WfoBasicTable
                        data={data[key]}
                        columns={columns}
                        customTableStyle={dropDownTableStyle}
                    />
                ),
            });
        }
    };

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
