import { css } from '@emotion/react';
import type { WfoThemeHelpers } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfObjectFieldStyles = () => {
    const surfObjectFieldStyles = css({
        width: '100%',
        '& > div': {
            width: '100%',
        },
    });
    return {
        surfObjectFieldStyles,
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

export const splitPrefixStyling = css`
    section.split-prefix {
        display: flex;
        flex-direction: column;
        flex-wrap: wrap;
        width: 100%;
        height: 80;
    }
`;
