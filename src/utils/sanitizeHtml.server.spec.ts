/**
 * @jest-environment node
 */
import { sanitizeHtml } from './sanitizeHtml';

// Without a DOM, DOMPurify hands its input back unchanged, so rendering on the server must not output it.
describe('sanitizeHtml() without a DOM', () => {
  it('returns an empty string', () => {
    expect(sanitizeHtml('<img src="x" onerror="alert(1)">')).toBe('');
  });
});
