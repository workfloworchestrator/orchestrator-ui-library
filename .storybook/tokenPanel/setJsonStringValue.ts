/**
 * Replaces the string at `path` in a JSON text and keeps all other text (formatting, key order) as it is.
 * Throws when `path` does not point to a string.
 */
export const setJsonStringValue = (text: string, path: string[], value: string): string => {
  let index = 0;
  let found: [number, number] | undefined;

  const skipWhitespace = () => {
    while (/\s/.test(text[index] ?? '')) index++;
  };
  const readString = () => {
    const start = index++;
    while (text[index] !== '"') index += text[index] === '\\' ? 2 : 1;
    index++;
    return { start, end: index, value: JSON.parse(text.slice(start, index)) as string };
  };
  const readValue = (currentPath: string[]): void => {
    skipWhitespace();
    const char = text[index];
    if (char === '{' || char === '[') {
      const isObject = char === '{';
      index++;
      for (let item = 0; ; item++) {
        skipWhitespace();
        if (text[index] === (isObject ? '}' : ']')) break;
        let key = String(item);
        if (isObject) {
          key = readString().value;
          skipWhitespace();
          index++; // ":"
        }
        readValue([...currentPath, key]);
        skipWhitespace();
        if (text[index] === ',') index++;
      }
      index++;
    } else if (char === '"') {
      const { start, end } = readString();
      if (currentPath.join('\u0000') === path.join('\u0000')) found = [start, end];
    } else {
      while (index < text.length && !/[\s,}\]]/.test(text[index])) index++;
    }
  };

  readValue([]);
  if (!found) throw new Error(`No string value at ${path.join('.')}`);
  return text.slice(0, found[0]) + JSON.stringify(value) + text.slice(found[1]);
};
