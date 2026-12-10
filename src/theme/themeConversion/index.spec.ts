import { mapThemeModificationsToTokenCss, wfoThemeModifications } from '../index';

describe('mapThemeModificationsToTokenCss (public export)', () => {
  it('compares with the library defaults: the library theme modifications give no tokens (S5)', () => {
    const tokenCss = mapThemeModificationsToTokenCss(wfoThemeModifications);

    expect(tokenCss).toContain('No differences from the library defaults');
    expect(tokenCss).not.toContain('--wfo-color');
  });

  it('writes a token for a value that differs from the library defaults (S4)', () => {
    const tokenCss = mapThemeModificationsToTokenCss({
      ...wfoThemeModifications,
      colors: {
        ...wfoThemeModifications.colors,
        LIGHT: { ...wfoThemeModifications.colors?.LIGHT, backgroundFilledPrimary: '#c00' },
      },
    });

    expect(tokenCss).toContain(':root {\n  --wfo-color-action-primary-background: #c00;\n}');
  });
});
