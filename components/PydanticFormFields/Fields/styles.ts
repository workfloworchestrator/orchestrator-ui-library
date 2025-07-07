import { css } from '@emotion/react';
import { WfoTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getCommonFormFieldStyles } from './commonStyles';

export const getSelectFieldStyles = (wfoTheme: WfoTheme) => {
    const { theme } = wfoTheme;
    const { formRowStyle } = getCommonFormFieldStyles(wfoTheme);

    const reactSelectInnerComponentStyles = {
        option: (
            baseStyles: object,
            state: { isSelected: boolean; isDisabled: boolean },
        ) => ({
            ...baseStyles,
            borderBottom: theme.border.thin,
            borderColor: theme.colors.lightShade,
            backgroundColor: theme.colors.lightestShade,
            color: state.isSelected
                ? theme.colors.primaryText
                : theme.colors.text,
        }),
        control: (baseStyles: object, state: { isFocused: boolean }) => {
            return {
                ...baseStyles,
                backgroundColor: state.isFocused
                    ? theme.colors.emptyShade
                    : theme.colors.lightestShade,
                color: theme.colors.text,
                border: `1px solid ${theme.colors.lightShade}`,
            };
        },
        input: (baseStyles: object) => ({
            ...baseStyles,
            color: theme.colors.text,
        }),
        singleValue: (baseStyles: object, state: { isDisabled: boolean }) => {
            const opacity = state.isDisabled ? 0.3 : 1;
            const transition = 'opacity 300ms';
            return {
                ...baseStyles,
                opacity,
                transition,
                color: theme.colors.text,
            };
        },
        menu: (baseStyles: object) => ({
            ...baseStyles,
            backgroundColor: theme.colors.lightestShade,
        }),
    };

    const containerStyle = css({
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
    });

    const reactSelectStyle = css({
        width: '100%',
    });
    const refreshButtonStyle = css({
        marginRight: theme.base / 2,
        cursor: 'pointer',
    });
    return {
        reactSelectInnerComponentStyles,
        formRowStyle,
        refreshButtonStyle,
        containerStyle,
        reactSelectStyle,
    };
};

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
