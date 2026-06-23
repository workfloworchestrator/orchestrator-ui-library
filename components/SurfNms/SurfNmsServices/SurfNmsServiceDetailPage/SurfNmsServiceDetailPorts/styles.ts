import { css } from '@emotion/react';
import { WfoThemeHelpers } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfNmsServicesPortStyles = ({
    theme,
    toSecondaryColor,
    isDarkModeActive,
}: WfoThemeHelpers) => {
    const euiTabStyle = css({
        maxWidth: theme.base * 8,
    });

    const euiPanelStyle = css({
        borderRadius: `0 0 ${theme.size.s} ${theme.size.s}`,
        borderTop: 'none',
        overflowY: 'auto',
        paddingTop: theme.size.s,
    });

    const portGroupStyle = css({
        gap: theme.size.base,
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        display: 'flex',
    });

    const portGroupContentStyle = css({
        padding: theme.size.s,
        gap: theme.size.m,
        flexWrap: 'wrap',
        display: 'flex',
    });

    const portContentStyle = css({
        display: 'flex',
        flexWrap: 'wrap',
        gap: theme.size.m,
    });

    const containerWrapperTitleStyles = css({
        height: theme.base * 3,
        minHeight: theme.base * 3,
        maxHeight: theme.base * 3,
        flexShrink: 0,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        backgroundColor: toSecondaryColor(theme.colors.primary),
        textAlign: 'center',
        justifyContent: 'center',
        display: 'flex',
        alignItems: 'center',
    });

    const containerWrapperStyles = css({
        ...(isDarkModeActive && {
            boxShadow: `${toSecondaryColor(
                theme.colors.primary,
            )} 0px 0px 0px 2px`,
        }),
        display: 'flex',
        flexWrap: 'wrap',
        flexDirection: 'column',
        flexGrow: 0,
    });

    const nonWrapperStyles = css({
        paddingTop: theme.base * 3.5,
    });

    const containerGroupStyle = css({
        paddingInline: theme.size.s,
        paddingBottom: theme.size.s,
    });

    const tabContainerStyle = css({
        display: 'flex',
        flexDirection: 'column',
        height: theme.base * 22,
    });

    const portGeneralInfoStyles = css({
        paddingInline: theme.size.l,
        paddingTop: theme.size.l,
        paddingBottom: theme.size.m,
    });

    const nmsServicesPortStyles = css({
        border: `1px solid ${theme.colors.lightShade}`,
    });

    const containerTitleStyles = css({
        maxWidth: '500px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
    });

    return {
        euiTabStyle,
        euiPanelStyle,
        portGroupStyle,
        portGroupContentStyle,
        portContentStyle,
        containerWrapperStyles,
        containerWrapperTitleStyles,
        nonWrapperStyles,
        containerGroupStyle,
        tabContainerStyle,
        portGeneralInfoStyles,
        containerTitleStyles,
        nmsServicesPortStyles,
    };
};
