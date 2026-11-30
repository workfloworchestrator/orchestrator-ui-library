<<<<<<< HEAD
import { getSummaryCardColor, moreIsWorseCountColor } from './summaryCardColor';

describe('getSummaryCardColor', () => {
  it('returns a fixed color as it is, whatever the count', () => {
    expect(getSummaryCardColor('warning', 3)).toBe('warning');
    expect(getSummaryCardColor('success', '-')).toBe('success');
  });

=======
import { getCountColor } from './getCountColor';

describe('getCountColor', () => {
>>>>>>> 20684c22 (Remove a leftover merge conflict line from the README)
  it.each([
    [3, 'danger'],
    ['3', 'danger'],
    [0, 'success'],
    [-1, 'success'],
    ['-', 'info'],
    ['', 'info'],
    [' ', 'info'],
<<<<<<< HEAD
  ] as const)('gives count %p to a rule: %s', (count, expectedColor) =>
    expect(getSummaryCardColor(moreIsWorseCountColor, count)).toBe(expectedColor),
  );

  it('runs your own rule', () => {
    const zeroIsGood = (count: number) => (count === 0 ? 'success' : 'info');

    expect(getSummaryCardColor(zeroIsGood, 0)).toBe('success');
    expect(getSummaryCardColor(zeroIsGood, 12)).toBe('info');
  });
=======
  ] as const)('count %p is %s', (count, expectedColor) => expect(getCountColor(count)).toBe(expectedColor));
>>>>>>> 20684c22 (Remove a leftover merge conflict line from the README)
});
