import { css } from '@emotion/react';
import { WfoTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfNmsServicesPortStyles = ({
    theme,
    toSecondaryColor,
}: WfoTheme) => {
    const euiTabStyle = css({
        maxWidth: theme.base * 8,
    });

    const euiPanelStyle = css({
        borderRadius: `0 0 ${theme.size.s} ${theme.size.s}`,
        borderTop: 'none',
        overflowY: 'scroll',
        paddingTop: theme.size.s,
    });

    const portGroupStyle = css({
        display: 'grid',
        gridTemplateColumns: `repeat(2, 1fr)`,
        gridAutoFlow: 'dense',
        gap: theme.size.base,
        [`@media (min-width: ${theme.breakpoint.xxl}px)`]: {
            gridTemplateColumns: `repeat(3, 1fr)`,
        },
        [`@media (min-width: ${theme.breakpoint.s * 4}px)`]: {
            gridTemplateColumns: `repeat(4, 1fr)`,
        },
    });

    const esiWrapperStyles = css({
        height: theme.base * 3,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        backgroundColor: toSecondaryColor(theme.colors.primary),
        textAlign: 'center',
        justifyContent: 'center',
        display: 'flex',
        alignItems: 'center',
    });

    const nonWrapperStyles = css({
        paddingTop: theme.base * 3.5,
    });

    const esiGroupStyle = css({
        paddingInline: theme.size.s,
        paddingBottom: theme.size.s,
    });

    const tabContainerStyle = css({
        display: 'flex',
        flexDirection: 'column',
        height: theme.base * 20,
        overflow: 'scroll',
    });

    return {
        euiTabStyle,
        euiPanelStyle,
        portGroupStyle,
        esiWrapperStyles,
        nonWrapperStyles,
        servicePortGroupStyle: esiGroupStyle,
        tabContainerStyle,
    };
};
