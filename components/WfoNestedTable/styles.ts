import { css } from '@emotion/react';
import {
    WfoTheme,
    getWfoGroupedTableStyles,
    getWfoTableStyles,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WIDTH_BUTTON_COLUMN } from './constants';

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
