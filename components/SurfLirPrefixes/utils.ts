import { IpPrefix, ipamStates } from '@/types';
import { IpPrefixSubscription, IpamState, LirPrefixFilter } from '@/types';

export const familyFullName = [
    'N/A',
    'N/A',
    'N/A',
    'N/A',
    'IPv4',
    'N/A',
    'IPv6',
];

export const filterIpPrefixSubscriptionsByStateOrRootPrefix = (
    rootPrefixFilters: LirPrefixFilter[],
    prefixStateFilters: LirPrefixFilter[],
    ipPrefixSubscriptions: IpPrefixSubscription[] = [],
) => {
    if (prefixStateFilters.length === 0 || rootPrefixFilters.length === 0) {
        return [];
    }
    const filteredByStates = ipPrefixSubscriptions.filter((item) =>
        prefixStateFilters.some(
            (filter) => item.state === ipamStates.indexOf(filter.name),
        ),
    );
    if (rootPrefixFilters.length === 0) {
        return filteredByStates;
    }
    return filteredByStates.filter((item) =>
        rootPrefixFilters.some(
            (filter) =>
                item.parent === filter.name || item.prefix === filter.name,
        ),
    );
};

export const getRootPrefixesFilters = (
    ipamFilters: IpPrefix[] | undefined,
): LirPrefixFilter[] | undefined => {
    return ipamFilters?.map((ipPrefix) => ({
        name: ipPrefix.prefix,
        selected: true,
        count: 0,
    }));
};

export const getPrefixStatesFromIpamStates = () =>
    ipamStates
        .filter((state) => state)
        .map((state) => ({
            name: state ?? '',
            selected: [
                ipamStates[IpamState.ALLOCATED],
                ipamStates[IpamState.FREE],
            ].includes(state),
            count: 0,
        }));

export function ipAddressToNumber(ipAddress: string) {
    const octets = ipAddress.split('.');
    if (octets.length === 4) {
        return (
            parseInt(octets[0], 10) * 16777216 +
            parseInt(octets[1], 10) * 65536 +
            parseInt(octets[2], 10) * 256 +
            parseInt(octets[3], 10)
        );
    } else {
        const hextets = ipAddress.split(':');
        let power;
        let result = 0;
        for (power = 128 - 16; hextets.length > 0; power = power - 16) {
            const hextet = parseInt(hextets[0], 16);
            if (!isNaN(hextet)) {
                result += hextet * 2 ** power;
            }
            hextets.shift();
        }
        return result;
    }
}
