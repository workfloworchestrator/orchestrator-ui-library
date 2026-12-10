import { readFileSync } from 'fs';
import { join } from 'path';

import { WfoThemeModifications, wfoThemeModifications } from '../wfoThemeModifications';
import { mapThemeModificationsToTokenCssWithDefaults } from './mapThemeModificationsToTokenCss';
import { colorTokenMappings, fontTokenMappings } from './themeModificationsToTokenMap';

const defaultThemeModifications = wfoThemeModifications;

const generatedTokensCss = readFileSync(join(__dirname, '../../tokens/generated/tokens.css'), 'utf8');

const DARK_MEDIA_QUERY_SELECTOR = ":root:not([data-wfo-color-mode='light'])";
const DARK_MODE_SELECTOR = ":root[data-wfo-color-mode='dark']";

const withColors = (colorMode: 'LIGHT' | 'DARK', changedColors: Record<string, string>): WfoThemeModifications => ({
  ...defaultThemeModifications,
  colors: {
    ...defaultThemeModifications.colors,
    [colorMode]: { ...defaultThemeModifications.colors?.[colorMode], ...changedColors },
  },
});

describe('mapThemeModificationsToTokenCss', () => {
  it('writes a changed light color as a token in :root and lists the related tokens to check (S4)', () => {
    const themeModifications = withColors('LIGHT', { backgroundFilledPrimary: '#c00' });

    const tokenCss = mapThemeModificationsToTokenCssWithDefaults(themeModifications, defaultThemeModifications);

    expect(tokenCss).toContain(':root {\n  --wfo-color-action-primary-background: #c00;\n}');
    expect(tokenCss).not.toContain('prefers-color-scheme');
    expect(tokenCss).not.toContain(DARK_MODE_SELECTOR);
    expect(tokenCss).toContain('--wfo-color-action-primary-background-hover');
    expect(tokenCss).toContain('--wfo-color-action-primary-text');
  });

  it('writes only the header and says there are no differences when the library defaults come in (S5)', () => {
    const tokenCss = mapThemeModificationsToTokenCssWithDefaults(defaultThemeModifications, defaultThemeModifications);

    expect(tokenCss).toContain('No differences from the library defaults');
    expect(tokenCss).not.toContain('--wfo-color');
    expect(tokenCss.trim().startsWith('/*')).toBe(true);
    expect(tokenCss.trim().endsWith('*/')).toBe(true);
  });

  it('does not write keys without a token and lists them as skipped (S6)', () => {
    const themeModifications = {
      ...withColors('LIGHT', { header: '#123456' }),
      breakpoint: { ...defaultThemeModifications.breakpoint, m: 800 },
    };

    const tokenCss = mapThemeModificationsToTokenCssWithDefaults(themeModifications, defaultThemeModifications);

    expect(tokenCss).toContain('breakpoint.m');
    expect(tokenCss).toContain('colors.LIGHT.header');
    expect(tokenCss).not.toContain('#123456');
    expect(tokenCss).not.toContain(':root {');
  });

  it('writes a changed dark color in both dark blocks with the library selectors (S7)', () => {
    const themeModifications = withColors('DARK', { textParagraph: '#eee' });

    const tokenCss = mapThemeModificationsToTokenCssWithDefaults(themeModifications, defaultThemeModifications);

    expect(tokenCss).toContain(
      `@media (prefers-color-scheme: dark) {\n  ${DARK_MEDIA_QUERY_SELECTOR} {\n    --wfo-color-text-default: #eee;\n  }\n}`,
    );
    expect(tokenCss).toContain(`${DARK_MODE_SELECTOR} {\n  --wfo-color-text-default: #eee;\n}`);
    expect(tokenCss).not.toContain(':root {');
  });

  it('writes the font family in :root', () => {
    const themeModifications = {
      ...defaultThemeModifications,
      font: { ...defaultThemeModifications.font, family: 'Comic Sans MS' },
    };

    const tokenCss = mapThemeModificationsToTokenCssWithDefaults(themeModifications, defaultThemeModifications);

    expect(tokenCss).toContain(':root {\n  --wfo-font-family-base: Comic Sans MS;\n}');
  });

  it('gives the same output for the same input', () => {
    const themeModifications = withColors('LIGHT', { link: '#00f' });

    expect(mapThemeModificationsToTokenCssWithDefaults(themeModifications, defaultThemeModifications)).toBe(
      mapThemeModificationsToTokenCssWithDefaults(themeModifications, defaultThemeModifications),
    );
  });

  describe('guards against drift from the generated tokens', () => {
    const mappedTokens = [
      ...colorTokenMappings.flatMap(({ token, relatedTokens }) => [token, ...relatedTokens]),
      ...fontTokenMappings.map(({ token }) => token),
    ];

    it.each(mappedTokens)('token %s exists in tokens.css', (token) => {
      expect(generatedTokensCss).toContain(`${token}:`);
    });

    it('uses the dark selectors of tokens.css', () => {
      expect(generatedTokensCss).toContain(DARK_MEDIA_QUERY_SELECTOR);
      expect(generatedTokensCss).toContain(DARK_MODE_SELECTOR);
      expect(generatedTokensCss).toContain('@media (prefers-color-scheme: dark)');
    });
  });
});
