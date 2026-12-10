/*
 * Core of the theme conversion. No runtime imports of EUI, React, hooks or the library defaults (type imports only):
 * the defaults come in as a parameter, so the tests can pass their own defaults.
 * The public function with the library defaults filled in is in `./index.ts`.
 */
import type { WfoThemeModifications } from '../wfoThemeModifications';
import { colorTokenMappings, fontTokenMappings } from './themeModificationsToTokenMap';

const DARK_MEDIA_QUERY_SELECTOR = ":root:not([data-wfo-color-mode='light'])";
const DARK_MODE_SELECTOR = ":root[data-wfo-color-mode='dark']";

type TokenDeclaration = { token: string; value: string };

const readValueAtPath = (themeObject: unknown, path: string[]): string | number | undefined => {
  let currentValue: unknown = themeObject;
  for (const pathKey of path) {
    if (typeof currentValue !== 'object' || currentValue === null) return undefined;
    currentValue = (currentValue as Record<string, unknown>)[pathKey];
  }
  return typeof currentValue === 'string' || typeof currentValue === 'number' ? currentValue : undefined;
};

const collectLeafPaths = (themeObject: unknown, parentPath: string[] = []): string[][] => {
  if (typeof themeObject !== 'object' || themeObject === null) return [parentPath];
  return Object.entries(themeObject).flatMap(([key, childValue]) => collectLeafPaths(childValue, [...parentPath, key]));
};

const formatDeclarations = (declarations: TokenDeclaration[], indent: string) =>
  declarations.map(({ token, value }) => `${indent}${token}: ${value};`).join('\n');

export const mapThemeModificationsToTokenCssWithDefaults = (
  themeModifications: WfoThemeModifications,
  defaultThemeModifications: WfoThemeModifications,
): string => {
  const lightDeclarations: TokenDeclaration[] = [];
  const darkDeclarations: TokenDeclaration[] = [];
  const relatedTokensToCheck = new Set<string>();
  const mappedPaths = new Set<string>();

  const findChangedValue = (path: string[]) => {
    mappedPaths.add(path.join('.'));
    const value = readValueAtPath(themeModifications, path);
    return value !== undefined && value !== readValueAtPath(defaultThemeModifications, path) ?
        String(value)
      : undefined;
  };

  colorTokenMappings.forEach(({ themeColorKey, token, relatedTokens }) => {
    (['LIGHT', 'DARK'] as const).forEach((colorMode) => {
      const changedValue = findChangedValue(['colors', colorMode, themeColorKey]);
      if (changedValue === undefined) return;
      (colorMode === 'LIGHT' ? lightDeclarations : darkDeclarations).push({ token, value: changedValue });
      relatedTokens.forEach((relatedToken) => relatedTokensToCheck.add(relatedToken));
    });
  });

  fontTokenMappings.forEach(({ themePath, token }) => {
    const changedValue = findChangedValue(themePath);
    if (changedValue !== undefined) lightDeclarations.push({ token, value: changedValue });
  });

  const skippedKeys = [...collectLeafPaths(themeModifications)]
    .map((path) => path.join('.'))
    .filter((pathKey) => !mappedPaths.has(pathKey))
    .filter((pathKey) => {
      const path = pathKey.split('.');
      return readValueAtPath(themeModifications, path) !== readValueAtPath(defaultThemeModifications, path);
    });

  const hasTokensToWrite = lightDeclarations.length > 0 || darkDeclarations.length > 0;

  const headerLines = [
    'Made by the theme conversion of @orchestrator-ui/orchestrator-ui-components.',
    'DEPRECATED: use it once to start this file, then edit the file by hand. It is removed after EUI is gone.',
    'Contrast is your own check: use WCAG 2.2 AA (4.5:1 for text).',
  ];
  if (!hasTokensToWrite && skippedKeys.length === 0) {
    headerLines.push('No differences from the library defaults: no tokens to write.');
  } else if (!hasTokensToWrite) {
    headerLines.push('No mapped values differ from the library defaults: no tokens to write.');
  }
  if (relatedTokensToCheck.size > 0) {
    headerLines.push('Check these related tokens, they may need a matching change:');
    relatedTokensToCheck.forEach((relatedToken) => headerLines.push(`  ${relatedToken}`));
  }
  if (skippedKeys.length > 0) {
    headerLines.push('Skipped, these keys have no token (EUI parts still get them through EuiProvider modify):');
    skippedKeys.forEach((skippedKey) => headerLines.push(`  ${skippedKey}`));
  }

  const header = `/*\n${headerLines.map((headerLine) => ` * ${headerLine}`).join('\n')}\n */`;

  const blocks: string[] = [];
  if (lightDeclarations.length > 0) {
    blocks.push(`:root {\n${formatDeclarations(lightDeclarations, '  ')}\n}`);
  }
  if (darkDeclarations.length > 0) {
    blocks.push(
      `@media (prefers-color-scheme: dark) {\n  ${DARK_MEDIA_QUERY_SELECTOR} {\n${formatDeclarations(darkDeclarations, '    ')}\n  }\n}`,
    );
    blocks.push(`${DARK_MODE_SELECTOR} {\n${formatDeclarations(darkDeclarations, '  ')}\n}`);
  }

  return [header, ...blocks].join('\n\n') + '\n';
};
