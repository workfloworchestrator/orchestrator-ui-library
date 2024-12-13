import React from 'react';

import {
    WfoTable,
    WfoTableProps,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoTdFullWidth } from './WfoTdFullWidth';
import { getWfoNestedTableStyles } from './styles';

export type WfoInnerTableProps<T extends object> = Pick<
    WfoTableProps<T>,
    | 'data'
    | 'columnConfig'
    | 'rowExpandingConfiguration'
    | 'isLoading'
    | 'className'
>;

export const WfoInnerTable = <T extends object>({
    data,
    columnConfig,
    rowExpandingConfiguration,
    isLoading,
    className,
}: WfoInnerTableProps<T>) => {
    const { innerTableStyle } = useWithOrchestratorTheme(
        getWfoNestedTableStyles,
    );

    return (
        <tr>
            <WfoTdFullWidth>
                <WfoTable
                    data={data}
                    columnConfig={columnConfig}
                    rowExpandingConfiguration={rowExpandingConfiguration}
                    isLoading={isLoading}
                    css={innerTableStyle}
                    className={className}
                />
            </WfoTdFullWidth>
        </tr>
    );
};
