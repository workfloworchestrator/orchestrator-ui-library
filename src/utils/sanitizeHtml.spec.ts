import { sanitizeHtml } from './sanitizeHtml';

const EMAIL_DOCUMENT =
  '<!doctype html><html><head><style>p{color:red}</style></head>'
  + '<body><p style="margin:0">Dear <b>customer</b>, see <a href="https://example.org">the portal</a>.</p>'
  + '<table><tbody><tr><td>cell</td></tr></tbody></table></body></html>';

describe('sanitizeHtml()', () => {
  it('removes script elements', () => {
    expect(sanitizeHtml('<p>text</p><script>alert(1)</script>')).not.toContain('<script');
  });

  it('removes event handler attributes', () => {
    const result = sanitizeHtml('<img src="x" onerror="alert(1)">');

    expect(result).toContain('<img src="x">');
    expect(result).not.toContain('onerror');
  });

  it('removes javascript: urls', () => {
    expect(sanitizeHtml('<a href="javascript:alert(1)">link</a>')).not.toContain('javascript:');
  });

  it('keeps the markup and styling of an email document', () => {
    const result = sanitizeHtml(EMAIL_DOCUMENT);

    expect(result).toContain('<style>p{color:red}</style>');
    expect(result).toContain(
      '<p style="margin:0">Dear <b>customer</b>, see <a href="https://example.org">the portal</a>.</p>',
    );
    expect(result).toContain('<table><tbody><tr><td>cell</td></tr></tbody></table>');
  });
});
