import process from 'process';

export type EnvironmentVariableQuery = {
    key: string;
    isRequired?: boolean;
};
export type EnvironmentVariablesRecord = Record<
    string,
    EnvironmentVariableQuery
>;

// By convention, only this function should be used to access the process.env object
// It trows an error if the variable is not set
export function getEnvironmentVariable({
    key,
    isRequired = true,
}: EnvironmentVariableQuery) {
    const value = process.env[key];

    if (isRequired && value === undefined) {
        throw new Error(`Missing environment variable: ${key}`);
    }

    return value;
}

// Fetching multiple environment variables. It collects all missing variables and throws an error if any are missing
export function getMultipleEnvironmentVariables<
    T extends EnvironmentVariablesRecord,
>(theInput: T): Record<keyof T, string | null> {
    const listOfMissingVars: string[] = [];

    const theOutputWithMissingVars = Object.entries(theInput).reduce(
        (acc, [key, value]) => {
            try {
                const retrievedEnvVar = getEnvironmentVariable(value);
                return {
                    ...acc,
                    [key]: retrievedEnvVar,
                };
            } catch (_) {
                listOfMissingVars.push(value.key);
                return {
                    ...acc,
                    [key]: null,
                };
            }
        },
        {} as Record<keyof T, string | null>,
    );

    if (listOfMissingVars.length > 0) {
        throw new Error(
            `Missing required environment variables: ${listOfMissingVars.join(', ')}`,
        );
    }

    return theOutputWithMissingVars;
}
