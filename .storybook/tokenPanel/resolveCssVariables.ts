const VARIABLE_PATTERN = /var\((--wfo-[\w-]+)\)/g;

/**
 * Replaces each `var(--wfo-*)` with the value of that token, so a browser without tokens.css (the Storybook manager)
 * can still compute a formula such as `color-mix()`. A reference it cannot resolve stays as it is.
 */
export const resolveCssVariables = (
  cssValue: string,
  cssValuesByVariable: Record<string, string>,
  variablesInProgress: string[] = [],
): string =>
  cssValue.replace(VARIABLE_PATTERN, (reference, cssVariable: string) => {
    const tokenValue = cssValuesByVariable[cssVariable];
    if (tokenValue === undefined || variablesInProgress.includes(cssVariable)) return reference;
    return resolveCssVariables(tokenValue, cssValuesByVariable, [...variablesInProgress, cssVariable]);
  });
