import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const tokensCss = readFileSync(join(__dirname, 'generated', 'tokens.css'), 'utf8');

// The first block is :root. Everything after it is a dark mode block.
const rootBlockEnd = tokensCss.indexOf('\n}\n') + 3;
const rootBlock = tokensCss.slice(tokensCss.indexOf(':root {'), rootBlockEnd);
const darkBlocks = tokensCss.slice(rootBlockEnd);

const readDeclarations = (block: string): Record<string, string> =>
  Object.fromEntries([...block.matchAll(/^\s*(--wfo-[\w-]+):\s*([^;]+);/gm)].map((match) => [match[1], match[2]]));

const rootTokens = readDeclarations(rootBlock);
const darkTokens = readDeclarations(darkBlocks);
const isBaseToken = (tokenName: string) => tokenName.startsWith('--wfo-base-');

describe('tokens.css base layer', () => {
  it('only references tokens that exist', () => {
    const declaredNames = new Set([...Object.keys(rootTokens), ...Object.keys(darkTokens)]);
    const referencedNames = [...tokensCss.matchAll(/var\((--wfo-[\w-]+)\)/g)].map((match) => match[1]);

    expect(referencedNames.filter((referencedName) => !declaredNames.has(referencedName))).toEqual([]);
  });

  it('declares base tokens on :root only, so dark mode cannot shadow an override', () => {
    expect(Object.keys(rootTokens).filter(isBaseToken).length).toBeGreaterThan(0);
    expect(Object.keys(darkTokens).filter(isBaseToken)).toEqual([]);
  });

  it.each([
    ['space', /^--wfo-space-/, '--wfo-base-space'],
    ['radius', /^--wfo-radius-(small|medium)$/, '--wfo-base-radius'],
    ['font size', /^--wfo-font-size-(xs|sm|md|lg|xl|2xl)$/, '--wfo-base-font-size'],
    ['line height', /^--wfo-font-line-height-(xs|sm|md|lg|xl|2xl)$/, '--wfo-base-font-size'],
  ])('derives every %s token from its base token', (_group, tokenNamePattern, baseName) => {
    const groupTokens = Object.entries(rootTokens).filter(([tokenName]) => tokenNamePattern.test(tokenName));

    expect(groupTokens.length).toBeGreaterThan(0);
    groupTokens.forEach(([, tokenValue]) => expect(tokenValue).toContain(`var(${baseName})`));
  });

  it('derives the primary action color from the base color in light and dark mode', () => {
    const primaryBackground = '--wfo-color-action-primary-background';

    expect(rootTokens[primaryBackground]).toContain('var(--wfo-base-color-primary)');
    expect(darkTokens[primaryBackground]).toContain('var(--wfo-base-color-primary)');
  });

  it('keeps fixed sizes and unrelated colors out of the base layer', () => {
    const fixedTokens = Object.entries(rootTokens).filter(([tokenName]) =>
      /^--wfo-(size-|radius-(none|full)$|color-(text-link|action-danger|status-))/.test(tokenName),
    );

    expect(fixedTokens.length).toBeGreaterThan(0);
    fixedTokens.forEach(([, tokenValue]) => expect(tokenValue).not.toContain('--wfo-base-'));
  });
});
