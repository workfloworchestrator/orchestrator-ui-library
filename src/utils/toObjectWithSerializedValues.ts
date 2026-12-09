// An absent value must leave an empty csv cell and never write the text "undefined"
const isEmptyCellValue = (value: unknown) => value === undefined || value === '';

export const toObjectWithSerializedValues = <T extends object>(inputObject: T) => {
  const entries = Object.entries(inputObject);
  const mappedEntries = entries.map(([key, value]) => {
    if (isEmptyCellValue(value)) {
      return [key, null];
    }
    if (value !== null && value.constructor !== Date && typeof value === 'object') {
      return [key, JSON.stringify(value)];
    }
    return [key, value];
  });

  return Object.fromEntries(mappedEntries);
};
