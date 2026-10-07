/**
 * The access points whose serial contains `query`.
 *
 * Case and surrounding whitespace are ignored, as the backend does when it matches Jira and Aruba
 * serials; Jira often stores them in lower case where Aruba reports upper case.
 */
export const filterBySerial = <T extends { serial: string }>(
    accessPoints: T[],
    query: string,
): T[] => {
    const needle = query.trim().toUpperCase();
    if (!needle) {
        return accessPoints;
    }
    return accessPoints.filter(({ serial }) =>
        serial.trim().toUpperCase().includes(needle),
    );
};
