import { getContrastRatio } from './contrast';

describe('getContrastRatio', () => {
  it('is 21 for white on black, whichever color comes first', () => {
    expect(getContrastRatio('rgb(255, 255, 255)', 'rgb(0, 0, 0)')).toBeCloseTo(21, 5);
    expect(getContrastRatio('rgb(0, 0, 0)', 'rgb(255, 255, 255)')).toBeCloseTo(21, 5);
  });

  it('matches a known ratio: #0b64dd on white is about 5.41', () => {
    expect(getContrastRatio('rgb(255, 255, 255)', 'rgb(11, 100, 221)')).toBeCloseTo(5.41, 2);
  });

  it('reads the color(srgb …) form a browser returns for color-mix()', () => {
    expect(getContrastRatio('color(srgb 1 1 1)', 'color(srgb 0.043137 0.392157 0.866667)')).toBeCloseTo(5.41, 2);
  });

  it('throws on a color it cannot read', () => {
    expect(() => getContrastRatio('hotpink', 'rgb(0, 0, 0)')).toThrow('hotpink');
  });
});
