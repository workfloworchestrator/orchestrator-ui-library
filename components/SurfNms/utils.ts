export const getChassisNameFromSubscriptionDescription = (
    subscriptionDescription: string,
): string => {
    return subscriptionDescription.split(' ', 3)[1];
};

export const portComparator = (leftPort: string, rightPort: string) =>
    leftPort.localeCompare(rightPort, undefined, {
        numeric: true,
        sensitivity: 'base',
    });
