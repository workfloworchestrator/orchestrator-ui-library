import { css } from '@emotion/react';
import { WfoTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfRealTimeSpeedStyles = ({ theme }: WfoTheme) => {
    const containerStyle = css({
        padding: theme.size.s,
        border: theme.border.thin,
        display: 'flex',
        justifyContent: 'space-between',
        gap: theme.size.m,
    });

    return {
        containerStyle,
    };
};
