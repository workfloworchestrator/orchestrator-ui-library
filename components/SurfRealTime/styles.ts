import { css } from '@emotion/react';
import { WfoThemeHelpers } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfRealTimeSpeedStyles = ({ theme }: WfoThemeHelpers) => {
    const containerStyle = css({
        display: 'flex',
        gap: theme.size.xs,
    });

    return {
        containerStyle,
    };
};
