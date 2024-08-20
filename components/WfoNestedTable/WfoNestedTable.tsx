import React from 'react';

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

import { useExpandedRowMap } from './useExpandedRowMap';

export type WfoNestedTable<T extends object, E extends object> = Omit<
    WfoBasicTableProps<T>,
    | 'isExpandable'
    | 'itemIdToExpandedRowMap'
    | 'itemId'
    | 'customTableStyle'
    | 'data'
> & {
    data: T[];
    columns:
        | WfoBasicTableColumnsWithControlColumns<T>
        | WfoBasicTableColumns<T>;
    expandedRowColumns:
        | WfoBasicTableColumnsWithControlColumns<E>
        | WfoBasicTableColumns<E>;
    itemId: keyof T & object;
    renderExpandedRow: (params: ExpandedRowParams<E, T>) => React.ReactNode;
};

export const WfoNestedTable = <T extends object, E extends object>({
    data,
    columns,
    expandedRowColumns,
    renderExpandedRow,
    itemId,
}: WfoNestedTable<T, E>) => {
    const { expandableTableStyle } = useWithOrchestratorTheme(
        getWfoBasicTableStyles,
    );
    const t = useTranslations('wfoComponents');
    const { dropDownTableStyle } = useWithOrchestratorTheme(
        getWfoBasicTableStyles,
    );

    const { itemIdToExpandedRowMap, updateExpandedRowMap } = useExpandedRowMap({
        columns: expandedRowColumns,
        customTableStyle: dropDownTableStyle,
        renderExpandedRow: renderExpandedRow,
    });

    const expandButtonColumn: WfoTableControlColumnConfig<T> = {
        expandButton: {
            field: 'expandButton',
            width: '60px',
            render: (_, row) => {
                const indexKey = row[itemId];
                const isExpanded =
                    itemIdToExpandedRowMap[indexKey] !== undefined;
                return indexKey ? (
                    <EuiButtonIcon
                        onClick={() => updateExpandedRowMap(indexKey, row)}
                        aria-label={isExpanded ? t('collapse') : t('expand')}
                        iconType={isExpanded ? 'arrowDown' : 'arrowRight'}
                    />
                ) : (
                    <EuiButtonIcon
                        disabled
                        iconType="arrowRight"
                        aria-label={t('expanded')}
                    />
                );
            },
        },
    };

    return (
        <WfoBasicTable
            data={data}
            columns={{ ...expandButtonColumn, ...columns }}
            isExpandable={true}
            itemIdToExpandedRowMap={itemIdToExpandedRowMap}
            itemId={itemId}
            customTableStyle={expandableTableStyle}
        />
    );
};
