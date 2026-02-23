import { css } from '@emotion/react';
import { WfoThemeHelpers } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfRealTimeSpeedStyles = ({ theme }: WfoThemeHelpers) => {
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
