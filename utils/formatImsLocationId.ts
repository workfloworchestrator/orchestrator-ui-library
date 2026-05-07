export const formatImsLocationId = (
    value: string | undefined,
): string | undefined => {
    if (!value || value.length <= 2) return value?.toUpperCase();
    return (
        value[0].toUpperCase() +
        value.slice(1, -1).toLowerCase() +
        value[value.length - 1].toUpperCase()
    );
};
