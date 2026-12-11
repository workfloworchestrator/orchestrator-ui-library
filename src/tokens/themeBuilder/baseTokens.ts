// Pure logic of the "Theme builder" story. Not exported from src/index.ts.
// Not named themeBuilder.ts: on a case-insensitive file system that clashes with ThemeBuilder.tsx.

export type BaseTokenColorControl = { cssName: string; label: string; kind: 'color' };
export type BaseTokenNumberControl = {
  cssName: string;
  label: string;
  kind: 'number';
  unit: 'px' | 'rem';
  min: number;
  max: number;
  step: number;
};
export type BaseToken = BaseTokenColorControl | BaseTokenNumberControl;
/** CSS variable name -> value, for example `{ '--wfo-base-space': '4px' }`. */
export type BaseTokenValues = Record<string, string>;

// Default values are not repeated here: the story reads them from the page (the generated tokens.css).
export const BASE_TOKENS: BaseToken[] = [
  { cssName: '--wfo-base-color-primary', label: 'Primary color', kind: 'color' },
  { cssName: '--wfo-base-space', label: 'Space', kind: 'number', unit: 'px', min: 2, max: 16, step: 1 },
  { cssName: '--wfo-base-radius', label: 'Radius', kind: 'number', unit: 'px', min: 0, max: 24, step: 1 },
  {
    cssName: '--wfo-base-font-size',
    label: 'Font size',
    kind: 'number',
    unit: 'rem',
    min: 0.75,
    max: 1.25,
    step: 0.025,
  },
];

/** The CSS a consumer pastes in their own file: only the base tokens that differ from the defaults, or ''. */
export const toBaseTokenCss = (values: BaseTokenValues, defaults: BaseTokenValues): string => {
  const changedDeclarations = BASE_TOKENS.flatMap(({ cssName }) => {
    const value = values[cssName];
    return value && value !== defaults[cssName] ? [`  ${cssName}: ${value};`] : [];
  });
  return changedDeclarations.length ? `:root {\n${changedDeclarations.join('\n')}\n}` : '';
};
