import { css } from '@emotion/react';
import type { WfoThemeHelpers } from '@orchestrator-ui/orchestrator-ui-components';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const useGetSurfContactFieldStyles = () => {
    const { theme } = useOrchestratorTheme();
    const surfContactFieldStyles = css({
        backgroundColor: theme.colors.backgroundBaseSubdued,
        '.euiComboBox__inputWrap': {
            backgroundColor: theme.colors.backgroundBaseSubdued,

            '&:focus-within': {
                backgroundColor: theme.colors.backgroundBaseNeutral,
            },
        },
        '&:focus-within': {
            backgroundColor: theme.colors.backgroundBaseNeutral,
        },
    });
    return {
        surfContactFieldStyles,
    };
};

export const getAcceptFieldStyles = ({ theme }: WfoThemeHelpers) => {
    const acceptFieldStyle = css({
        '.acceptField': {
            'label.warning': {
                color: theme.colors.danger,
            },
            '.skip': {
                color: theme.colors.success,
                fontStyle: 'italic',
            },

            // Don't touch the margin + padding: they also control if the user can click on the checkbox instead of label
            '.level_2': {
                marginLeft: '24px',
                padding: 0,
                label: {
                    marginTop: 0,
                },
            },

            '.labelTitle': {
                fontWeight: '600',
                color: theme.colors.text,
            },
        },
    });

    return {
        acceptFieldStyle: acceptFieldStyle,
    };
};

export const getCommonFormFieldStyles = ({ theme }: WfoThemeHelpers) => {
    const formRowStyle = css({
        marginBottom: theme.base * 2,

        '.euiText': {
            color: theme.colors.text,
        },
        '.euiFormLabel': {
            color: theme.colors.text,
            cursor: 'text',
            '&.euiFormLabel-isFocused': {
                color: theme.colors.primaryText,
            },
        },
        '.euiFormRow__labelWrapper': {
            display: 'flex',
            flexDirection: 'column',
        },
    });

    const errorStyle = css({
        color: theme.colors.dangerText,
    });

    return {
        errorStyle,
        formRowStyle,
    };
};

export const getLabelListStyles = ({ theme }: WfoThemeHelpers) => {
    const containerStyle = css({
        border: `thin solid ${theme.colors.textSubdued}`,
        padding: theme.size.m,
        display: 'flex',
        flexDirection: 'column',
        gap: theme.size.xs,
    });

    const rowStyle = css({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: theme.size.s,
    });

    const removedRowStyle = css({
        '.euiText': {
            textDecoration: 'line-through',
        },
    });

    return {
        containerStyle,
        rowStyle,
        removedRowStyle,
    };
};

export const SURF_FIELD_HELP_TEXT_CLASS = 'surfFieldHelpText';

// Forms with help text reserve an extra line below every input to keep inputs aligned
export const getSurfFieldHelpTextStyles = ({ theme }: WfoThemeHelpers) =>
    css({
        [`form:has(.${SURF_FIELD_HELP_TEXT_CLASS}) .euiFormRow`]: {
            paddingBottom: `calc(${theme.base * 3}px + ${theme.size.xs})`,
        },
        [`.euiFormRow .${SURF_FIELD_HELP_TEXT_CLASS}`]: {
            position: 'absolute',
            insetInline: 0,
            bottom: theme.base * 2,
            paddingTop: theme.size.xs,
            lineHeight: `${theme.base}px`,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
        },
    });
