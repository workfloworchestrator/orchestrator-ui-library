// Shared by the "Design tokens" and "Component styles" panels (Storybook manager).
import { styled } from 'storybook/theming';

import { wfoTokens } from '../../src/tokens';
import { resolveCssVariables } from './resolveCssVariables.ts';
import type { TokenFile } from './tokenPanelApi.ts';

export type TokenSourceFiles = Record<TokenFile, Record<string, unknown>>;
export type DesignToken = { file: TokenFile; path: string[]; type?: string; value: string; cssVariable: string };

// Same key as scripts/build-tokens.mjs uses for src/tokens/generated/tokens.ts.
const toCamelCase = (path: string[]) =>
  path.map((part, partIndex) => (partIndex ? part[0].toUpperCase() + part.slice(1) : part)).join('');
export const getCssVariable = (path: string[]) =>
  wfoTokens[toCamelCase(path) as keyof typeof wfoTokens]?.replace(/^var\((.*)\)$/, '$1');

export const flattenTokens = (file: TokenFile, group: Record<string, unknown>, path: string[] = [], type?: string) =>
  Object.entries(group).flatMap(([key, child]): DesignToken[] => {
    if (key.startsWith('$') || !child || typeof child !== 'object') return [];
    const childGroup = child as Record<string, unknown>;
    const childType = (childGroup.$type as string | undefined) ?? type;
    const childPath = [...path, key];
    if (!('$value' in childGroup)) return flattenTokens(file, childGroup, childPath, childType);
    const cssVariable = getCssVariable(childPath);
    return cssVariable ?
        [{ file, path: childPath, type: childType, value: String(childGroup.$value), cssVariable }]
      : [];
  });

// A DTCG alias "{space.100}" is a CSS variable at runtime.
export const toCssValue = (value: string) =>
  value.replace(/\{([^}]+)\}/g, (_, aliasPath: string) => `var(${getCssVariable(aliasPath.split('.'))})`);

// Any CSS color -> #rrggbb, so the native color picker (with its eyedropper) can show it.
export const toHexColor = (color: string) => {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return '#000000';
  context.fillStyle = '#000000';
  context.fillStyle = color;
  if (context.fillStyle.startsWith('#')) return context.fillStyle;
  // A color the canvas keeps as "rgba(…)" or "color(srgb …)" (a mix, a transparent color): read one painted pixel.
  context.clearRect(0, 0, 1, 1);
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
  if (!alpha) return '#000000';
  return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
};

// The swatch of a formula token ("color-mix(…)", "var(--wfo-…)"): the color the browser computes for it.
// The manager has no tokens.css, so each var() is first replaced by the panel's own token value (mode and draft aware).
export const toSwatchHexColor = (tokenValue: string, cssValuesByVariable: Record<string, string>) => {
  const probe = document.createElement('span');
  probe.style.color = resolveCssVariables(toCssValue(tokenValue), cssValuesByVariable);
  document.body.appendChild(probe);
  const computedColor = getComputedStyle(probe).color;
  probe.remove();
  return toHexColor(computedColor);
};

export const getDraftKey = (token: Pick<DesignToken, 'file' | 'path'>) => `${token.file}:${token.path.join('.')}`;

export const Panel = styled.div(({ theme }) => ({
  padding: 12,
  fontSize: theme.typography.size.s2,
  color: theme.color.defaultText,
}));
export const Header = styled.div({ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8 });
export const Title = styled.strong({ flex: 1 });
export const Button = styled.button<{ isPrimary?: boolean }>(({ theme, isPrimary }) => ({
  padding: '4px 10px',
  borderRadius: theme.input.borderRadius,
  border: `1px solid ${isPrimary ? theme.color.secondary : theme.appBorderColor}`,
  background: isPrimary ? theme.color.secondary : theme.background.content,
  color: isPrimary ? theme.color.lightest : theme.color.defaultText,
  font: 'inherit',
  cursor: 'pointer',
  '&:disabled': { opacity: 0.4, cursor: 'default' },
}));
export const TextInput = styled.input(({ theme }) => ({
  width: '100%',
  padding: '4px 6px',
  borderRadius: theme.input.borderRadius,
  border: `1px solid ${theme.input.border}`,
  background: theme.input.background,
  color: theme.input.color,
  fontFamily: theme.typography.fonts.mono,
  fontSize: theme.typography.size.s1,
}));
export const Toggle = styled.label({ display: 'flex', gap: 6, alignItems: 'center', marginTop: 8, cursor: 'pointer' });
export const StatusMessage = styled.p(({ theme }) => ({ margin: '8px 0', color: theme.textMutedColor }));
export const Row = styled.label({
  display: 'grid',
  gridTemplateColumns: '28px 1fr',
  gap: 8,
  alignItems: 'center',
  marginTop: 10,
});
export const RowText = styled.span({ display: 'grid', gap: 2 });
export const TokenName = styled.span<{ isChanged: boolean }>(({ theme, isChanged }) => ({
  fontSize: theme.typography.size.s1,
  wordBreak: 'break-all',
  color: isChanged ? theme.color.warning : theme.textMutedColor,
  fontWeight: isChanged ? theme.typography.weight.bold : undefined,
}));
export const ColorPicker = styled.input(({ theme }) => ({
  width: 28,
  height: 28,
  padding: 0,
  border: `1px solid ${theme.appBorderColor}`,
  borderRadius: theme.input.borderRadius,
  background: 'none',
  cursor: 'pointer',
}));
