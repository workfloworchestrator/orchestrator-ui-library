import { toPathSegment } from './pathSegment';

describe('toPathSegment()', () => {
  it.each(['validate_l2vpn', 'task_clean_up_tasks', 'Modify-Port2'])('keeps the name %p unchanged', (name) => {
    expect(toPathSegment(name)).toBe(name);
  });

  it.each([
    ['a parent-directory segment', '..'],
    ['a current-directory segment', '.'],
    ['a slash', '../settings/search-index/reset'],
    ['a query string', 'validate_l2vpn?x=1'],
    ['a fragment', 'validate_l2vpn#x'],
    ['a percent sign', '%2e%2e'],
    ['a backslash', '..\\settings'],
    ['whitespace', 'validate l2vpn'],
    ['an empty string', ''],
  ])('rejects %s', (_label, name) => {
    expect(() => toPathSegment(name)).toThrow(/Invalid path segment/);
  });
});
