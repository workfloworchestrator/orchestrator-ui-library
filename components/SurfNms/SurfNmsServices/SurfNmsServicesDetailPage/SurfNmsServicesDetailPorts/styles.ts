import { css } from '@emotion/react';
import { WfoTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfNmsServicesPortStyles = ({
    theme,
    toSecondaryColor,
    isDarkThemeActive,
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

    const portGroupContentStyle = css({
        padding: theme.size.s,
    });

    const portContentStyle = css({
        display: 'flex',
        flexWrap: 'wrap',
        gap: theme.size.m,
    });

    const esiWrapperTitleStyles = css({
        height: theme.base * 3,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        backgroundColor: toSecondaryColor(theme.colors.primary),
        textAlign: 'center',
        justifyContent: 'center',
        display: 'flex',
        alignItems: 'center',
    });

    const esiWrapperStyles = css([
        {
            width: 'fit-content',
            flexGrow: 0,
        },
        isDarkThemeActive && {
            boxShadow: `${toSecondaryColor(
                theme.colors.primary,
            )} 0px 0px 0px 2px`,
        },
    ]);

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
    });

    const portGeneralInfoStyles = css({
        paddingInline: theme.size.l,
        paddingTop: theme.size.l,
        paddingBottom: theme.size.m,
    });

    const nmsServicesPortStyles = css({
        border: `1px solid ${theme.colors.lightShade}`,
    });

    return {
        euiTabStyle,
        euiPanelStyle,
        portGroupStyle,
        portGroupContentStyle,
        portContentStyle,
        esiWrapperStyles,
        esiWrapperTitleStyles,
        nonWrapperStyles,
        servicePortGroupStyle: esiGroupStyle,
        tabContainerStyle,
        portGeneralInfoStyles,
        nmsServicesPortStyles,
    };
};
