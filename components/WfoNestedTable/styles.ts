import { css } from '@emotion/react';
import {
    CONTROL_CELL_CLASS,
    DATA_CELL_CLASS,
    WfoThemeHelpers,
    getWfoGroupedTableStyles,
    getWfoTableStyles,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WIDTH_BUTTON_COLUMN } from './constants';

export const getWfoNestedTableStyles = (wfoTheme: WfoThemeHelpers) => {
    const { expandedRowStyle } = getWfoTableStyles(wfoTheme);
    const { innerTableHeaderStyle } = getWfoGroupedTableStyles(wfoTheme);

    const { theme } = wfoTheme;

    const firstColumnLeftMarginStyle = css({
        '&:first-child > *': {
            marginLeft: WIDTH_BUTTON_COLUMN,
        },
    });

    const innerTableStyle = css({
        'thead > tr > th': [innerTableHeaderStyle, firstColumnLeftMarginStyle],
        'tbody > tr > td': [expandedRowStyle, firstColumnLeftMarginStyle],
    });

    const getTableDataNestedRowsStyle = (nestingLevel: number) =>
        css({
            [`td.${CONTROL_CELL_CLASS}:first-child > div`]: {
                marginLeft: `${
                    WIDTH_BUTTON_COLUMN + nestingLevel * theme.base
                }px`,
            },
            [`td.${DATA_CELL_CLASS} > div`]: {
                marginLeft: `${nestingLevel * (theme.base / 2)}px`,
            },
        });

    return {
        innerTableStyle,
        firstColumnLeftMarginStyle,
        getTableDataNestedRowsStyle,
    };
};
