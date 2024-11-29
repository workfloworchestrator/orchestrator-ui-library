import React from 'react';

import { css } from '@emotion/react';
import {
    WfoGroupedTable,
    WfoGroupedTableProps,
    getWfoGroupedTableStyles,
    getWfoTableStyles,
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoTdFullWidth } from '@/components';
import { WIDTH_BUTTON_COLUMN } from '@/components/WfoNestedTable/constants';
import { getWfoNestedTableStyles } from '@/components/WfoNestedTable/styles';

export const WfoInnerNestedTable = <T extends object>({
    data,
    columnConfig,
    isLoading,
    groupNameLabel,
    className,
}: WfoGroupedTableProps<T>) => {
    const wfoTheme = useOrchestratorTheme();

    const { expandedRowStyle } = getWfoTableStyles(wfoTheme);
    const { innerTableHeaderStyle } = getWfoGroupedTableStyles(wfoTheme);

    // const { innerTableStyle } = useWithOrchestratorTheme(
    //     getWfoNestedTableStyles,
    // );
    const firstColumnLeftMarginStyle = css({
        '&:first-child > *:first-child': {
            marginLeft: WIDTH_BUTTON_COLUMN,
        },
    });

    const innerGroupedTableStyle = css({
        'thead > tr > th': [innerTableHeaderStyle, firstColumnLeftMarginStyle],
        'tbody > tr > td': [expandedRowStyle, firstColumnLeftMarginStyle],
    });

    return (
        <tr>
            <WfoTdFullWidth>
                <WfoGroupedTable
                    data={data}
                    columnConfig={columnConfig}
                    isLoading={isLoading}
                    groupNameLabel={groupNameLabel}
                    // css={innerTableStyle}
                    css={innerGroupedTableStyle}
                    className={className}
                />
            </WfoTdFullWidth>
        </tr>
    );
};
