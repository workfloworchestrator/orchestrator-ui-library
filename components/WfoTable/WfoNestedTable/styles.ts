import { css } from '@emotion/react';
import { WfoTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getWfoGroupedTableStyles, getWfoTableStyles } from '@/components';
import { WIDTH_BUTTON_COLUMN } from '@/components/WfoTable/WfoNestedTable/constants';

export const getWfoNestedTableStyles = (wfoTheme: WfoTheme) => {
    const { expandedRowStyle } = getWfoTableStyles(wfoTheme);
    const { innerTableHeaderStyle } = getWfoGroupedTableStyles(wfoTheme);

    const firstColumnLeftMarginStyle = css({
        '&:first-child > *:first-child': {
            marginLeft: WIDTH_BUTTON_COLUMN,
        },
    });

    const innerTableStyle = css({
        'thead > tr > th': [innerTableHeaderStyle, firstColumnLeftMarginStyle],
        'tbody > tr > td': [expandedRowStyle, firstColumnLeftMarginStyle],
    });

    return {
        innerTableStyle,
        firstColumnLeftMarginStyle,
    };
};
