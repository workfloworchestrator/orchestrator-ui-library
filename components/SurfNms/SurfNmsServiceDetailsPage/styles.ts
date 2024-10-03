import { css } from '@emotion/react';
import { WfoTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfNmsServiceDetailsPageStyles = ({ theme }: WfoTheme) => {
    const contentHeaderStyle = css({
        display: 'flex',
        alignItems: 'center',
        gap: theme.size.m,
    });

    return { contentHeaderStyle };
};
