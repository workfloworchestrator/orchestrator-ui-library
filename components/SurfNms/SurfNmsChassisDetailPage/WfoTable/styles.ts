import { CSSProperties } from 'react';

import { css } from '@emotion/react';
import { WfoTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const getWfoTableStyles = ({ theme }: WfoTheme) => {
    const radius = theme.border.radius.medium;

    const tableStyle = css({
        width: '100%',
    });

    const headerStyle = css({
        backgroundColor: theme.colors.lightShade,
        fontSize: theme.size.m,
        textAlign: 'left',
        'tr>:first-child': {
            borderTopLeftRadius: radius,
        },
        'tr>:last-child': {
            borderTopRightRadius: radius,
        },
    });

    const rowStyle = css({
        height: '40px',
        borderStyle: 'solid',
        borderWidth: '0 0 1px 0',
        borderColor: theme.colors.lightShade,
    });

    const cellStyle = css({
        paddingLeft: theme.size.m,
        paddingRight: theme.size.m,
        whiteSpace: 'nowrap',
        verticalAlign: 'middle',
    });

    const setWidth = (width?: CSSProperties['width']) =>
        width !== undefined &&
        css({
            minWidth: width,
            maxWidth: width,
            overflow: 'hidden',
        });

    return {
        tableStyle,
        headerStyle,
        rowStyle,
        cellStyle,
        setWidth,
    };
};
