import DOMPurify from 'dompurify';

/**
 * Strips scripts, event handlers and javascript: urls from html that comes from the backend, such as
 * confirmation mails, before it is rendered with dangerouslySetInnerHTML. The whole document is kept so
 * that a mail keeps its <style> rules. Without a DOM (server rendering) DOMPurify returns its input
 * unchanged, so nothing is returned there.
 */
export const sanitizeHtml = (html: string): string =>
  DOMPurify.isSupported ? DOMPurify.sanitize(html, { WHOLE_DOCUMENT: true }) : '';
