const DEFAULT_COLOR = 'lightShade';

export type ColorMappings<T> = {
    [key: string]: T[];
};

export const getColorForState = <T>(
    colorMappings: ColorMappings<T>,
    state: T,
): string => {
    for (const [colorName, states] of Object.entries(colorMappings)) {
        if (states.includes(state)) {
            return colorName;
        }
    }
    return DEFAULT_COLOR;
};
