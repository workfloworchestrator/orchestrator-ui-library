const PATH_SEGMENT_PATTERN = /^[A-Za-z0-9_-]+$/;

/**
 * Returns a value that is safe to put in one segment of an API path.
 *
 * Values such as workflow names can come from the browser URL. Encoding alone is not enough: it leaves `.` and `..`
 * unchanged, and those still change which API path the request goes to. Only letters, digits, `_` and `-` are allowed.
 */
export const toPathSegment = (value: string): string => {
  if (!PATH_SEGMENT_PATTERN.test(value)) {
    throw new Error(`Invalid path segment: ${JSON.stringify(value)}`);
  }
  return encodeURIComponent(value);
};
