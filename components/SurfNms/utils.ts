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

export const mergeGnmiDataIntoItem = <ItemType>(
    item: ItemType,
    gnmiData: Partial<ItemType>,
): ItemType => {
    const itemWithGnmiData: ItemType = {
        ...item,
    };

    for (const key in gnmiData) {
        const gnmiValue = gnmiData[key] || item[key];
        itemWithGnmiData[key] = gnmiValue;
    }

    return itemWithGnmiData;
};
