import { css } from '@emotion/react';
import { WfoTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfNmsServicesPortTabsStyles = ({ theme }: WfoTheme) => {
    const euiTabStyle = css({
        maxWidth: theme.base * 8,
    });

    const euiPanelStyle = css({
        borderRadius: `0 0 ${theme.size.s} ${theme.size.s}`,
        overflowY: 'scroll',
        maxHeight: theme.base * 20,
    });

    return {
        euiTabStyle,
        euiPanelStyle,
    };
};
