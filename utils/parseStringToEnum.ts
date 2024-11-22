// Todo: move to library (https://github.com/workfloworchestrator/orchestrator-ui-library/issues/692)
// For proper type inference pass the enum as generic when calling the function: parseEnum<MyEnum>(..., ...)
export const parseStringToEnum = <T extends string>(
    value: string,
    enumValues: Readonly<Record<T, string>>,
): T | null =>
    Object.values(enumValues).includes(value) ? (value as T) : null;
