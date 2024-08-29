import React from 'react';

import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { WfoTable, WfoTableProps } from '@/components';
import { getWfoNestedTableStyles } from '@/components/WfoTable/WfoNestedTable/styles';

export type WfoInnerTableProps<T extends object> = Pick<
    WfoTableProps<T>,
    'data' | 'columnConfig' | 'isLoading'
>;

export const WfoInnerTable = <T extends object>({
    data,
    columnConfig,
    isLoading,
}: WfoInnerTableProps<T>) => {
    const { innerTableStyle } = useWithOrchestratorTheme(
        getWfoNestedTableStyles,
    );

    // ColSpan of 999 is required to use the full width available
    return (
        <tr>
            <td colSpan={999}>
                <WfoTable
                    data={data}
                    columnConfig={columnConfig}
                    isLoading={isLoading}
                    css={innerTableStyle}
                />
            </td>
        </tr>
    );
};
