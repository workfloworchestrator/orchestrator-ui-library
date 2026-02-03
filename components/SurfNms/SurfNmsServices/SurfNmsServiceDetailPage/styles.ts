import { css } from '@emotion/react';
import { WfoThemeHelpers } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfNmsServiceDetailsPageStyles = ({
    theme,
}: WfoThemeHelpers) => {
    const contentHeaderStyle = css({
        display: 'flex',
        alignItems: 'center',
        gap: theme.size.m,
    });

    return { contentHeaderStyle };
};
