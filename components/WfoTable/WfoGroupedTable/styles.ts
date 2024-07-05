import { css } from '@emotion/react';
import { WfoTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const getWfoGroupedTableStyles = ({ theme }: WfoTheme) => {
    const innerTableHeaderStyle = css({
        fontSize: theme.size.m,
        textAlign: 'left',
        backgroundColor: theme.colors.lightestShade,
    });

    return {
        innerTableHeaderStyle,
    };
};
