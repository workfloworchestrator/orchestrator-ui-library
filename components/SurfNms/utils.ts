import { NmsChassisPort } from '@/types';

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

export const getInterfaces = (ports: NmsChassisPort[]) =>
    ports?.map((port) => {
        if (port.speed === '100G') {
            return 'et-' + port.name;
        }
        if (port.name.includes('/')) {
            return 'xe-' + port.name;
        }
        return port.name;
    }) ?? [];
