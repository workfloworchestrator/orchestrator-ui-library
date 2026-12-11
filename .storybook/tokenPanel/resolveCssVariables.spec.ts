import { resolveCssVariables } from './resolveCssVariables.ts';

describe('resolveCssVariables', () => {
  it('replaces a var() with the value of that token', () => {
    expect(resolveCssVariables('var(--wfo-base-color-primary)', { '--wfo-base-color-primary': '#0b64dd' })).toBe(
      '#0b64dd',
    );
  });

  it('follows a chain of tokens and keeps color-mix() for the browser to compute', () => {
    const cssValues = {
      '--wfo-base-color-primary': '#0b64dd',
      '--wfo-color-action-primary-background': 'color-mix(in srgb, var(--wfo-base-color-primary), white 39%)',
      '--wfo-color-focus': 'var(--wfo-color-action-primary-background)',
    };

    expect(resolveCssVariables('var(--wfo-color-focus)', cssValues)).toBe('color-mix(in srgb, #0b64dd, white 39%)');
  });

  it('leaves a var() it does not know as it is', () => {
    expect(resolveCssVariables('var(--wfo-unknown)', {})).toBe('var(--wfo-unknown)');
  });

  it('stops on a loop instead of running forever', () => {
    const cssValues = { '--wfo-a': 'var(--wfo-b)', '--wfo-b': 'var(--wfo-a)' };

    expect(resolveCssVariables('var(--wfo-a)', cssValues)).toBe('var(--wfo-a)');
  });
});
