/*
 * Data only. Maps a theme modifications key to the design token that replaces it.
 * Every key that is not listed here has no token and is reported as skipped.
 */

export type ThemeColorMode = 'LIGHT' | 'DARK';

export type ColorTokenMapping = {
  themeColorKey: string;
  token: string;
  relatedTokens: string[];
};

export type FontTokenMapping = {
  themePath: string[];
  token: string;
};

export const colorTokenMappings: ColorTokenMapping[] = [
  { themeColorKey: 'textParagraph', token: '--wfo-color-text-default', relatedTokens: [] },
  { themeColorKey: 'textHeading', token: '--wfo-color-text-heading', relatedTokens: [] },
  { themeColorKey: 'textSubdued', token: '--wfo-color-text-subdued', relatedTokens: [] },
  { themeColorKey: 'link', token: '--wfo-color-text-link', relatedTokens: [] },
  { themeColorKey: 'borderBasePlain', token: '--wfo-color-border-default', relatedTokens: [] },
  { themeColorKey: 'backgroundBasePlain', token: '--wfo-color-background-default', relatedTokens: [] },
  {
    themeColorKey: 'backgroundBaseSubdued',
    token: '--wfo-color-background-subdued',
    relatedTokens: ['--wfo-color-background-hover'],
  },
  {
    themeColorKey: 'backgroundFilledPrimary',
    token: '--wfo-color-action-primary-background',
    relatedTokens: ['--wfo-color-action-primary-background-hover', '--wfo-color-action-primary-text'],
  },
  {
    themeColorKey: 'backgroundFilledDanger',
    token: '--wfo-color-action-danger-background',
    relatedTokens: ['--wfo-color-action-danger-background-hover', '--wfo-color-action-danger-text'],
  },
  { themeColorKey: 'primary', token: '--wfo-color-focus', relatedTokens: [] },
  {
    themeColorKey: 'danger',
    token: '--wfo-color-status-danger-icon',
    relatedTokens: ['--wfo-color-status-danger-surface'],
  },
  {
    themeColorKey: 'success',
    token: '--wfo-color-status-success-icon',
    relatedTokens: ['--wfo-color-status-success-surface'],
  },
  {
    themeColorKey: 'warning',
    token: '--wfo-color-status-warning-icon',
    relatedTokens: ['--wfo-color-status-warning-surface'],
  },
];

export const fontTokenMappings: FontTokenMapping[] = [
  { themePath: ['font', 'family'], token: '--wfo-font-family-base' },
];
