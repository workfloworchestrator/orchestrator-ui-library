import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { BASE_TOKENS, toBaseTokenCss } from './baseTokens';

const DEFAULTS = {
  '--wfo-base-color-primary': '#0b64dd',
  '--wfo-base-space': '8px',
  '--wfo-base-radius': '8px',
  '--wfo-base-font-size': '1rem',
};

describe('toBaseTokenCss', () => {
  it('returns an empty string when nothing changed', () => {
    expect(toBaseTokenCss({ ...DEFAULTS }, DEFAULTS)).toBe('');
  });

  it('writes only the changed tokens, in the order of the base layer', () => {
    expect(toBaseTokenCss({ ...DEFAULTS, '--wfo-base-radius': '0px', '--wfo-base-space': '4px' }, DEFAULTS)).toBe(
      ':root {\n  --wfo-base-space: 4px;\n  --wfo-base-radius: 0px;\n}',
    );
  });

  it('ignores a token that has no value yet', () => {
    expect(toBaseTokenCss({ '--wfo-base-space': '' }, DEFAULTS)).toBe('');
  });
});

describe('BASE_TOKENS', () => {
  it('has a control for every base token in tokens.css', () => {
    const tokensCss = readFileSync(join(__dirname, '..', 'generated', 'tokens.css'), 'utf8');
    const baseTokenNames = [...tokensCss.matchAll(/^\s*(--wfo-base-[\w-]+):/gm)].map((match) => match[1]);

    expect(BASE_TOKENS.map(({ cssName }) => cssName).sort()).toEqual(baseTokenNames.sort());
  });
});
