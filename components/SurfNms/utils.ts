export const getChassisNameFromSubscriptionDescription = (
    subscriptionDescription: string,
): string => {
    return subscriptionDescription.split(' ', 3)[1];
};
